/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  TRAIN_ZONE_LIMIT,
  type TrainLearn,
  type TrainLearnSection,
  type TrainZone,
} from '@loconet-web-gateway/api'

/** Something about a learned lap that needs looking at before it is used. */
export interface LearnProblem {
  kind: 'too_few' | 'too_many' | 'repeated' | 'never_cleared' | 'no_handover'
  address: number | null
}

/**
 * What a learned lap means for the zones: one zone per section in loop order, how long each is, how far round the lap
 * the first zone starts from the first section seen, and what is wrong.
 */
export interface LearnedLoop {
  zones: TrainZone[]
  lengths: number[]
  lead: number
  problems: LearnProblem[]
}

const FEWEST = 2

const problem = (
  kind: LearnProblem['kind'],
  address: number | null = null
): LearnProblem => ({ kind, address })

function sectionProblems(
  sections: readonly TrainLearnSection[]
): LearnProblem[] {
  const problems: LearnProblem[] = []
  if (sections.length < FEWEST) problems.push(problem('too_few'))
  if (sections.length > TRAIN_ZONE_LIMIT) problems.push(problem('too_many'))
  sections.forEach((section, index) => {
    const { address, cleared_ms } = section
    if (sections.findIndex((other) => other.address === address) < index) {
      problems.push(problem('repeated', address))
      return
    }
    const last = index === sections.length - 1
    if (cleared_ms === null && !last) {
      problems.push(problem('never_cleared', address))
      return
    }
    const afterNext = sections[index + 2]
    if (cleared_ms !== null && afterNext && cleared_ms > afterNext.entered_ms) {
      problems.push(problem('no_handover', address))
    }
  })
  return problems
}

function zoneFor(address: number, existing: readonly TrainZone[]): TrainZone {
  const known = existing.find((zone) => zone.sensor === address)
  if (known) return known
  const template = existing[0]
  return {
    name: `Section ${address}`,
    sensor: address,
    station: false,
    approach_speed: template?.approach_speed ?? 20,
    stop_delay_s: template?.stop_delay_s ?? 3,
    timeout_s: template?.timeout_s ?? 30,
  }
}

const rotate = <T>(list: readonly T[], first: number): T[] => [
  ...list.slice(first),
  ...list.slice(0, first),
]

/**
 * The zones a learned lap gives: one for each section in the order the train passed them, starting from the section
 * of the first zone there was when the lap passed it, a section that already had a zone keeping its name, station and
 * settings and a new one named after its section; each zone's share of the loop from the time between entering it
 * and entering the next; and what looks wrong, such as a section that never reported clear, one still occupied when
 * the train was two sections on, or one seen twice.
 * @param learn What the gateway recorded.
 * @param existing The zones there were before.
 */
export default function learnedLoop(
  learn: TrainLearn,
  existing: readonly TrainZone[]
): LearnedLoop {
  const { sections } = learn
  const lap = learn.lap_ms ?? 0
  const lengths = sections.map((section, index) => {
    const next = sections[index + 1]?.entered_ms ?? lap
    return lap > 0 ? Math.max(0, next - section.entered_ms) / lap : 0
  })
  const first = Math.max(
    0,
    sections.findIndex(({ address }) => address === existing[0]?.sensor)
  )
  return {
    zones: rotate(sections, first).map(({ address }) =>
      zoneFor(address, existing)
    ),
    lengths: rotate(lengths, first),
    lead: lengths.slice(0, first).reduce((sum, length) => sum + length, 0),
    problems: lap > 0 ? sectionProblems(sections) : [problem('too_few')],
  }
}
