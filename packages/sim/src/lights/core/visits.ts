/* SPDX-License-Identifier: GPL-3.0-or-later */

import { clockMinute } from '../../core/clock.ts'
import { randomBelow } from '../../core/random.ts'
import {
  type Change,
  emit,
  inWindow,
  type MomentsState,
  type MomentsStep,
  MS_PER_MINUTE,
} from './momentsStep.ts'
import type { LightsSetup } from './types.ts'

function intervalMs(moments: MomentsState, everyMin: number): number {
  const everyMs = everyMin * MS_PER_MINUTE
  return Math.floor(everyMs / 2) + randomBelow(moments, everyMs)
}

function finish(step: MomentsStep, house: number): void {
  const visit = step.moments.visits[house]
  if (!visit) return
  visit.active = false
  if (visit.moment !== 'house_party') {
    emit(step, house, 'off', 'night_life')
    return
  }
  emit(step, house, 'party_end', 'house_party')
  if (!visit.wasOn) emit(step, house, 'off', 'house_party')
}

/**
 * End every visit whose time is up.
 * @param step The step.
 */
export function endVisits(step: MomentsStep): void {
  step.setup.houses.forEach((_, house) => {
    const visit = step.moments.visits[house]
    if (visit?.active && step.clock.nowMs >= visit.until) finish(step, house)
  })
}

/**
 * End a house's visit early, and its party with it.
 * @param step The step.
 * @param house The house.
 */
export function endVisit(step: MomentsStep, house: number): void {
  const visit = step.moments.visits[house]
  if (!visit?.active) return
  visit.active = false
  if (visit.moment === 'house_party')
    emit(step, house, 'party_end', 'house_party')
}

/**
 * End every party.
 * @param step The step.
 */
export function endParties(step: MomentsStep): void {
  step.setup.houses.forEach((_, house) => {
    if (step.moments.visits[house]?.moment === 'house_party')
      endVisit(step, house)
  })
}

const canVisit = (step: MomentsStep, house: number, party: boolean) =>
  !step.moments.visits[house]?.active && step.on[house] === party

function visit(step: MomentsStep, moment: 'night_life' | 'house_party'): void {
  const party = moment === 'house_party'
  const candidates = step.setup.houses
    .map((_, house) => house)
    .filter((house) => canVisit(step, house, party))
  if (candidates.length === 0) return
  const house = candidates[randomBelow(step.moments, candidates.length)]
  const { house_party, night_life } = step.setup.moments
  const stayMin = party ? house_party.party_min : night_life.stay_min
  step.moments.visits[house] = {
    active: true,
    moment,
    until: step.clock.nowMs + stayMin * MS_PER_MINUTE,
    wasOn: step.on[house],
  }
  emit(step, house, party ? 'party' : 'on', moment)
}

function chance(
  step: MomentsStep,
  key: 'nightLifeAt' | 'partyAt',
  open: boolean,
  everyMin: number,
  moment: 'night_life' | 'house_party'
): void {
  const { moments, clock } = step
  const next = moments[key]
  if (!open) {
    moments[key] = null
    return
  }
  if (next !== null && clock.nowMs < next) return
  moments[key] = clock.nowMs + intervalMs(moments, everyMin)
  if (next !== null) visit(step, moment)
}

/**
 * Start a night-life visit or a party now and then, while their time of day lasts.
 * @param step The step.
 */
export function chances(step: MomentsStep): void {
  const { night_life, house_party, lights_out } = step.setup.moments
  const { minute } = step.clock
  const lightsOut = clockMinute(lights_out.time)
  const night = inWindow(minute, lightsOut, clockMinute(night_life.until))
  const evening = step.dusk !== null && inWindow(minute, step.dusk, lightsOut)
  chance(
    step,
    'nightLifeAt',
    night_life.enabled && night,
    night_life.every_min,
    'night_life'
  )
  chance(
    step,
    'partyAt',
    house_party.enabled && evening,
    house_party.every_min,
    'house_party'
  )
}

/**
 * Start a party in a house now, for the house party's length.
 * @param moments The moments.
 * @param setup The settings.
 * @param house The house.
 * @param on Whether it shows lit now.
 * @param now The gateway's clock.
 */
export function startParty(
  moments: MomentsState,
  setup: LightsSetup,
  house: number,
  on: boolean,
  now: number
): Change[] {
  const before = moments.visits[house]
  moments.visits[house] = {
    active: true,
    moment: 'house_party',
    until: now + setup.moments.house_party.party_min * MS_PER_MINUTE,
    wasOn: before?.active ? before.wasOn : on,
  }
  return [{ house, kind: 'party', moment: 'house_party' }]
}

/**
 * A house was switched by hand: its visit ends.
 * @param moments The moments.
 * @param house The house.
 * @returns Whether that ended a party.
 */
export function switchedByHand(moments: MomentsState, house: number): boolean {
  const visit = moments.visits[house]
  const party = visit?.active === true && visit.moment === 'house_party'
  if (visit) visit.active = false
  return party
}
