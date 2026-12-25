/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  TrainLearn as LearnView,
  TrainLearnState,
} from '@loconet-web-gateway/api'

import { drive } from './commands.ts'
import { LEARN_LIMIT, MS_PER_S } from './constants.ts'
import { halt } from './motion.ts'
import { paceSpeed } from './route.ts'
import type { Train, TrainOutput } from './types.ts'

/** Why learning failed, as the firmware's TrainLearnProblem. */
export type LearnProblem = 'timeout' | 'stopped' | 'too_many' | null

/** One section of the measured lap, timed from the lap's start. */
export interface LearnSection {
  address: number
  entered_ms: number
  cleared_ms: number | null
}

/** The firmware's TrainLearn: which lap, what the measured lap recorded and when to give up. */
export interface TrainLearn {
  state: TrainLearnState
  problem: LearnProblem
  first: number | null
  latest: number | null
  seen: number
  lap_start_ms: number
  lap_ms: number | null
  silence_ms: number
  deadline_ms: number
  sections: LearnSection[]
}

const unchanged = (): TrainOutput => ({
  acquire: false,
  drive: null,
  changed: false,
})

const changed = (): TrainOutput => ({ ...unchanged(), changed: true })

/** Not learning, and nothing learned. */
export const createLearn = (): TrainLearn => ({
  state: 'idle',
  problem: null,
  first: null,
  latest: null,
  seen: 0,
  lap_start_ms: 0,
  lap_ms: null,
  silence_ms: 0,
  deadline_ms: 0,
  sections: [],
})

/**
 * Whether the train is on one of the two laps.
 * @param learn Learning the track.
 */
export const learnActive = (learn: TrainLearn) =>
  learn.state === 'warming' || learn.state === 'measuring'

function fail(learn: TrainLearn, problem: LearnProblem): true {
  learn.state = 'failed'
  learn.problem = problem
  return true
}

function record(learn: TrainLearn, address: number, now: number): boolean {
  if (learn.sections.length >= LEARN_LIMIT) return fail(learn, 'too_many')
  learn.sections.push({
    address,
    entered_ms: now - learn.lap_start_ms,
    cleared_ms: null,
  })
  return false
}

function lapDone(learn: TrainLearn, now: number): boolean {
  if (learn.state === 'measuring') {
    learn.lap_ms = now - learn.lap_start_ms
    learn.state = 'done'
    return true
  }
  learn.state = 'measuring'
  learn.seen = 1
  learn.lap_start_ms = now
  return record(learn, learn.first as number, now)
}

function enter(learn: TrainLearn, address: number, now: number): boolean {
  if (address === learn.latest) return false
  learn.latest = address
  learn.deadline_ms = now + learn.silence_ms
  learn.first ??= address
  if (address === learn.first && learn.seen > 0) return lapDone(learn, now)
  learn.seen++
  if (learn.state !== 'measuring' || address === learn.first) return false
  return record(learn, address, now)
}

/**
 * A sensor report, as the firmware's train_learn_sensor.
 * @param learn Learning the track.
 * @param address The sensor.
 * @param on Whether it reports occupied.
 * @param now The gateway's clock.
 * @returns Whether it ended learning, done or failed.
 */
export function learnSensor(
  learn: TrainLearn,
  address: number,
  on: boolean,
  now: number
): boolean {
  if (!on) {
    if (learn.state === 'measuring' || learn.state === 'done') {
      const section = learn.sections.findLast(
        (recorded) => recorded.address === address
      )
      if (section) section.cleared_ms = now - learn.lap_start_ms
    }
    return false
  }
  return learnActive(learn) && enter(learn, address, now)
}

function silenceMs(train: Train): number {
  const longest = Math.max(
    0,
    ...train.config.zones.map((zone) => zone.timeout_s)
  )
  return longest * MS_PER_S
}

/**
 * Start learning, as the firmware's train_learn_start: the timetable ends and the train runs forward at regular speed
 * with its lights on.
 * @param train The train.
 * @param learn Learning the track, started again.
 * @param now The gateway's clock.
 */
export function learnStart(
  train: Train,
  learn: TrainLearn,
  now: number
): TrainOutput {
  const lights = train.config.train.functions.find((button) => button.lights)
  const functions = lights ? { [String(lights.number)]: true } : {}
  const out = drive(train, {
    speed: paceSpeed(train.config, 'regular'),
    direction: 'forward',
    functions,
  })
  train.learning = true
  Object.assign(learn, createLearn(), {
    state: 'warming',
    silence_ms: silenceMs(train),
    deadline_ms: now + silenceMs(train),
  })
  return out
}

function end(train: Train): TrainOutput {
  train.learning = false
  halt(train, 'stopped')
  return changed()
}

/**
 * Pass a sensor report to learning; the train stops when learning ends.
 * @param train The train.
 * @param learn Learning the track.
 * @param address The sensor.
 * @param on Whether it reports occupied.
 * @param now The gateway's clock.
 */
export function learnReport(
  train: Train,
  learn: TrainLearn,
  address: number,
  on: boolean,
  now: number
): TrainOutput {
  const ended = learnSensor(learn, address, on, now)
  return ended && train.learning ? end(train) : unchanged()
}

/**
 * Stop the train when learning times out, and end learning when the train was stopped or driven by hand.
 * @param train The train.
 * @param learn Learning the track.
 * @param now The gateway's clock.
 */
export function learnTick(
  train: Train,
  learn: TrainLearn,
  now: number
): TrainOutput {
  if (!learnActive(learn)) return unchanged()
  if (
    !train.learning ||
    train.state === 'stopped' ||
    train.state === 'stalled'
  ) {
    train.learning = false
    fail(learn, 'stopped')
    return changed()
  }
  if (now < learn.deadline_ms) return unchanged()
  fail(learn, 'timeout')
  return end(train)
}

/**
 * Learning the track as the API reports it.
 * @param learn Learning the track.
 */
export const learnView = (learn: TrainLearn): LearnView => ({
  state: learn.state,
  problem: learn.problem,
  seen: learn.seen,
  lap_ms: learn.lap_ms,
  sections: learn.sections.map((section) => ({ ...section })),
})
