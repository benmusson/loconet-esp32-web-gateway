/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsMoment } from '@loconet-web-gateway/api'

import type { LightsSetup } from './types.ts'

export const MINUTES_PER_DAY = 1440
export const MS_PER_MINUTE = 60_000

/** The clocks and the sky for one step, like the firmware's LightsMomentsClock. */
export interface MomentsClock {
  nowMs: number
  known: boolean
  day: number
  minute: number
  sunset: number | null
  cloudCover: number | null
}

/** A house lit for a while by Night life or a party, and how it was before. */
export interface Visit {
  active: boolean
  moment: 'night_life' | 'house_party'
  until: number
  wasOn: boolean
}

/** Dusk or Lights out going through the houses one at a time, by building. */
export interface Sequence {
  moment: 'dusk' | 'lights_out'
  order: number[]
  next: number
  at: number
}

/** The moments' own state, like the firmware's LightsMoments. */
export interface MomentsState {
  random: number
  settled: boolean
  lastMinute: number
  duskDay: number | null
  sequence: Sequence | null
  visits: (Visit | undefined)[]
  nightLifeAt: number | null
  partyAt: number | null
}

/** One house to change, and the moment that changes it. */
export interface Change {
  house: number
  kind: 'on' | 'off' | 'party' | 'party_end'
  moment: LightsMoment
}

/** One step's view: the clocks, today's dusk and each house's switch as the step has left it. */
export interface MomentsStep {
  moments: MomentsState
  setup: LightsSetup
  clock: MomentsClock
  dusk: number | null
  on: boolean[]
  out: Change[]
}

/**
 * A random number below a limit, from the same xorshift the firmware uses.
 * @param moments The moments, whose random state moves on.
 * @param below The limit, above 0.
 */
export function randomBelow(moments: MomentsState, below: number): number {
  let value = moments.random
  value = (value ^ (value << 13)) >>> 0
  value = (value ^ (value >>> 17)) >>> 0
  value = (value ^ (value << 5)) >>> 0
  moments.random = value
  return value % below
}

/**
 * The minute of the day of a time as HH:MM.
 * @param text The time.
 */
export const minuteOf = (text: string) =>
  Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5))

/**
 * Whether a minute is in a window that may run past midnight.
 * @param minute The minute.
 * @param start Its first minute.
 * @param stop The minute after its last.
 */
export function inWindow(minute: number, start: number, stop: number): boolean {
  if (start === stop) return false
  if (start < stop) return minute >= start && minute < stop
  return minute >= start || minute < stop
}

/**
 * Add a change unless the house already shows it.
 * @param step The step.
 * @param house The house.
 * @param kind The change.
 * @param moment The moment making it.
 */
export function emit(
  step: MomentsStep,
  house: number,
  kind: Change['kind'],
  moment: LightsMoment
): void {
  const on = step.on[house]
  if ((kind === 'on' && on) || (kind === 'off' && !on)) return
  step.out.push({ house, kind, moment })
  if (kind !== 'party_end') step.on[house] = kind !== 'off'
}
