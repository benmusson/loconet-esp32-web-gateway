/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  Power,
  TrainConfig,
  TrainProblem,
  TrainStatus,
} from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'

import finishStation from '../finishStation'
import isPowered from '../isPowered'

export type StatusTone = 'idle' | 'moving' | 'waiting' | 'problem'
export type StatusProblem = 'power' | 'stall' | 'help' | null

export interface StatusDescription {
  headline: string
  detail: string | null
  nextStop: string | null
  nextStopZone: number | null
  tone: StatusTone
  problem: StatusProblem
}

type Story = Pick<StatusDescription, 'headline' | 'detail'>

const HELP: Partial<Record<NonNullable<TrainProblem>, Story>> = {
  not_found: {
    headline: "We can't find the train",
    detail: "Check it's on the rails, then tap Try again.",
  },
  no_control: {
    headline: "The train won't answer",
    detail: 'Check its number in Settings.',
  },
  taken_over: {
    headline: 'Someone else took the controls',
    detail: 'Start the train to take them back.',
  },
}

function stoppedStory(train: TrainStatus, config: TrainConfig): Story {
  const waiting = train.schedule.enabled && !train.schedule.active
  const zone = train.zone === null ? null : config.zones[train.zone - 1]
  if (zone?.station) {
    return waiting
      ? { headline: `All tucked in at ${zone.name}`, detail: null }
      : { headline: `Waiting at ${zone.name}`, detail: null }
  }
  if (waiting) return { headline: 'Waiting for the schedule', detail: null }
  if (zone) return { headline: `Stopped near ${zone.name}`, detail: null }
  return { headline: 'Ready for the first train', detail: null }
}

function problemStory(
  train: TrainStatus,
  config: TrainConfig,
  power: Power['state']
): (Story & { problem: StatusProblem }) | null {
  const powerOff = !isPowered(power)
  if (train.problem === 'power_off' && train.state === 'stalled') {
    return {
      headline: 'The power went off',
      detail: powerOff
        ? 'Turn it on, then tap Try again.'
        : 'It is back on. Tap Try again.',
      problem: 'power',
    }
  }
  if (powerOff) {
    return {
      headline:
        power === 'off' ? 'Track power is off' : 'Everything is stopped',
      detail: 'Turn it on to run the train.',
      problem: 'power',
    }
  }
  const help = train.problem === null ? undefined : HELP[train.problem]
  if (help && (train.state === 'stalled' || train.state === 'stopped')) {
    return { ...help, problem: 'help' }
  }
  if (train.state !== 'stalled') return null
  const next =
    train.next_zone === null ? null : zoneName(config.zones, train.next_zone)
  return {
    headline: next
      ? `The train hasn't reached ${next}`
      : 'The train has stopped',
    detail: "Check it's on the rails.",
    problem: 'stall',
  }
}

function runningHeadline(train: TrainStatus, config: TrainConfig): string {
  if (train.zone === null) return 'On the way'
  const here = zoneName(config.zones, train.zone)
  const leaving =
    config.zones[train.zone - 1]?.station &&
    train.timetable[0]?.from === train.zone
  return `${leaving ? 'Leaving' : 'Passing'} ${here}`
}

/**
 * The train's state in plain words for the ticket, telling one story: where the train is now in
 * the headline (`Passing Church`, `Boarding at Eastgate`), the station it stops at next, and a
 * tone for colouring. Track power that is off and a stalled train come first, with what to do,
 * worded from the gateway's `problem` rather than its message.
 * @param train The train status.
 * @param config The train configuration, for zone names, stations and the schedule.
 * @param power The track power state; `unknown` is ignored.
 */
export default function describeStatus(
  train: TrainStatus,
  config: TrainConfig,
  power: Power['state'] = 'on'
): StatusDescription {
  const quiet = { nextStop: null, nextStopZone: null, detail: null }
  const problem = problemStory(train, config, power)
  if (problem) return { ...quiet, ...problem, tone: 'problem' }

  const timetable = train.mode === 'timetable'
  const stopZone = timetable ? finishStation(config, train) : null
  const ahead = {
    nextStop: stopZone === null ? null : zoneName(config.zones, stopZone),
    nextStopZone: stopZone,
    detail: null,
    problem: null,
  }
  const here = train.zone === null ? null : zoneName(config.zones, train.zone)

  if (train.mode === 'manual' && train.state !== 'stopped') {
    return { ...ahead, ...quiet, headline: 'Driving by hand', tone: 'moving' }
  }
  switch (train.state) {
    case 'starting':
      return { ...ahead, headline: 'All aboard', tone: 'moving' }
    case 'locating':
      return {
        ...ahead,
        ...quiet,
        headline: 'Finding the train',
        tone: 'moving',
      }
    case 'arriving':
      return {
        ...ahead,
        headline: ahead.nextStop ? `Arriving at ${ahead.nextStop}` : 'Arriving',
        nextStop: null,
        detail: 'Slowing for the platform',
        tone: 'moving',
      }
    case 'boarding':
      return {
        ...ahead,
        nextStop: null,
        nextStopZone: null,
        headline: here ? `Boarding at ${here}` : 'Boarding',
        tone: 'waiting',
      }
    case 'running':
      return {
        ...ahead,
        headline: train.finishing
          ? `Last stop ${ahead.nextStop ?? 'the next station'}`
          : runningHeadline(train, config),
        tone: 'moving',
      }
    case 'stopped':
      if (train.speed > 0) {
        return {
          ...ahead,
          ...quiet,
          headline: 'Driving by hand',
          tone: 'moving',
        }
      }
      return {
        ...ahead,
        ...quiet,
        ...stoppedStory(train, config),
        tone: 'idle',
      }
    case 'stalled':
      return {
        ...ahead,
        ...quiet,
        headline: 'The train has stopped',
        tone: 'problem',
      }
  }
}
