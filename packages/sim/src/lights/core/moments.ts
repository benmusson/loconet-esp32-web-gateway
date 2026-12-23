/* SPDX-License-Identifier: GPL-3.0-or-later */

import { DUSK_WEATHER_MIN, type LightsMoment } from '@loconet-web-gateway/api'
import { clockMinute, MINUTES_PER_DAY } from '../../core/clock.ts'
import { randomBelow, randomSeed } from '../../core/random.ts'
import {
  type Change,
  emit,
  inWindow,
  type MomentsClock,
  type MomentsState,
  type MomentsStep,
} from './momentsStep.ts'
import type { LightsSetup } from './types.ts'
import { chances, endParties, endVisit, endVisits } from './visits.ts'

const CATCH_UP_MIN = 5
const DUSK_LATE_MIN = 60

/**
 * Nothing running; the first step with a known clock settles every house to its times.
 * @param seed The random choices' seed.
 */
export const createMoments = (seed: number): MomentsState => ({
  random: randomSeed(seed),
  settled: false,
  lastMinute: 0,
  duskDay: null,
  sequence: null,
  visits: [],
  nightLifeAt: null,
  partyAt: null,
})

/**
 * The local minute Dusk starts today, weather included, or null.
 * @param setup The settings.
 * @param clock The clock and the sky.
 */
export function duskMinute(
  setup: LightsSetup,
  clock: MomentsClock
): number | null {
  const { dusk } = setup.moments
  if (!dusk.enabled || !clock.known || clock.sunset === null) return null
  const cloud =
    dusk.weather && clock.cloudCover !== null && clock.cloudCover >= 0
      ? clock.cloudCover
      : 0
  const start =
    clock.sunset -
    dusk.before_sunset_min -
    Math.trunc((DUSK_WEATHER_MIN * cloud) / 100)
  return Math.max(0, start)
}

/**
 * The moment changing houses now, or null.
 * @param moments The moments.
 */
export function momentNow(moments: MomentsState): LightsMoment | null {
  if (moments.sequence) return moments.sequence.moment
  const active = moments.visits.filter((visit) => visit?.active)
  if (active.some((visit) => visit?.moment === 'house_party'))
    return 'house_party'
  return active.length > 0 ? 'night_life' : null
}

const ahead = (from: number, to: number) =>
  (to - from + MINUTES_PER_DAY) % MINUTES_PER_DAY

function crossed(step: MomentsStep, target: number): boolean {
  const gap = ahead(step.moments.lastMinute, target)
  return gap >= 1 && gap <= ahead(step.moments.lastMinute, step.clock.minute)
}

function onAt(step: MomentsStep, house: number): number | null {
  const { on } = step.setup.houses[house].lights.schedule
  return on === null ? step.dusk : clockMinute(on)
}

function offAt(step: MomentsStep, house: number): number | null {
  const { off } = step.setup.houses[house].lights.schedule
  if (off !== null) return clockMinute(off)
  const lightsOut = step.setup.moments.lights_out
  return lightsOut.enabled ? clockMinute(lightsOut.time) : null
}

function settle(step: MomentsStep): void {
  step.setup.houses.forEach((_, house) => {
    const on = onAt(step, house)
    const off = offAt(step, house)
    if (on === null || off === null) return
    if (inWindow(step.clock.minute, on, off)) emit(step, house, 'on', 'dusk')
    else emit(step, house, 'off', 'lights_out')
  })
  step.moments.sequence = null
  if (step.dusk !== null && step.clock.minute >= step.dusk) {
    step.moments.duskDay = step.clock.day
  }
}

function start(step: MomentsStep, moment: 'dusk' | 'lights_out'): void {
  const order = step.setup.houses
    .filter(({ lights }) =>
      moment === 'dusk'
        ? lights.schedule.on === null
        : lights.schedule.off === null
    )
    .map(({ building }) => building)
  for (let i = order.length; i > 1; i--) {
    const j = randomBelow(step.moments, i)
    ;[order[i - 1], order[j]] = [order[j], order[i - 1]]
  }
  step.moments.sequence = { moment, order, next: 0, at: step.clock.nowMs }
  if (moment === 'lights_out') endParties(step)
}

function sequenceStep(step: MomentsStep): void {
  const { sequence } = step.moments
  if (!sequence || step.clock.nowMs < sequence.at) return
  const lighting = sequence.moment === 'dusk'
  const { moments } = step.setup
  const gapS = lighting ? moments.dusk.gap_s : moments.lights_out.gap_s
  while (sequence.next < sequence.order.length) {
    const building = sequence.order[sequence.next++]
    const house = step.setup.houses.findIndex((h) => h.building === building)
    if (house < 0 || step.on[house] === lighting) continue
    if (!lighting) endVisit(step, house)
    emit(step, house, lighting ? 'on' : 'off', sequence.moment)
    sequence.at = step.clock.nowMs + gapS * 1000
    return
  }
  step.moments.sequence = null
}

function cross(step: MomentsStep): void {
  step.setup.houses.forEach(({ lights }, house) => {
    const { on, off } = lights.schedule
    if (on !== null && crossed(step, clockMinute(on))) {
      endVisit(step, house)
      emit(step, house, 'on', 'dusk')
    }
    if (off !== null && crossed(step, clockMinute(off))) {
      endVisit(step, house)
      emit(step, house, 'off', 'lights_out')
    }
  })
  const lightsOut = step.setup.moments.lights_out
  if (lightsOut.enabled && crossed(step, clockMinute(lightsOut.time))) {
    start(step, 'lights_out')
  }
}

function duskDue(step: MomentsStep): void {
  const { clock, dusk, moments } = step
  if (dusk === null || clock.day === moments.duskDay) return
  if (clock.minute < dusk || clock.minute >= dusk + DUSK_LATE_MIN) return
  moments.duskDay = clock.day
  start(step, 'dusk')
}

function followClock(step: MomentsStep): void {
  const { moments, clock } = step
  const passed = ahead(moments.lastMinute, clock.minute)
  if (!moments.settled || passed > CATCH_UP_MIN) settle(step)
  else if (passed > 0) cross(step)
  moments.lastMinute = clock.minute
  moments.settled = true
  duskDue(step)
}

/**
 * What changes now, like the firmware's lights_moments_step.
 * @param moments The moments.
 * @param setup The settings and houses.
 * @param clock The clocks and the sky.
 * @param on Each house's switch before the step.
 */
export function stepMoments(
  moments: MomentsState,
  setup: LightsSetup,
  clock: MomentsClock,
  on: readonly boolean[]
): Change[] {
  const step: MomentsStep = {
    moments,
    setup,
    clock,
    dusk: duskMinute(setup, clock),
    on: [...on],
    out: [],
  }
  endVisits(step)
  if (clock.known) followClock(step)
  sequenceStep(step)
  if (clock.known) chances(step)
  return step.out
}
