/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsMoment, LightsSky } from '@loconet-web-gateway/api'

import { effectId } from './effects.ts'
import { duskMinute, momentNow, stepMoments } from './moments.ts'
import { type Change, type MomentsClock, randomBelow } from './momentsStep.ts'
import { mark } from './state.ts'
import { type Lights, LOOK, ON, PERCENT_LIMIT, TRANSITION } from './types.ts'
import { startParty } from './visits.ts'

const SEQUENCE_FADE = 30
const NIGHT_LIFE_FADE = 20
const PARTY_FALLBACK = 9
const PARTY_EFFECTS = [
  'Rainbow',
  'Colorloop',
  'Theater Rainbow',
  'Colorwaves',
  'Pride 2015',
]

const fadeOf = (moment: LightsMoment) =>
  moment === 'dusk' || moment === 'lights_out'
    ? SEQUENCE_FADE
    : moment === 'night_life'
      ? NIGHT_LIFE_FADE
      : TRANSITION

function partyEffect(lights: Lights): number {
  const ids = PARTY_EFFECTS.filter((name) => lights.effects.includes(name)).map(
    (name) => effectId(lights.effects, name)
  )
  return ids.length === 0
    ? PARTY_FALLBACK
    : ids[randomBelow(lights.moments, ids.length)]
}

function light(lights: Lights, house: number, fade: number): void {
  if (!lights.villageOn) {
    lights.villageOn = true
    lights.config.houses.forEach((_, id) => {
      lights.housesOn[id] = false
      mark(lights, id, ON)
    })
  }
  lights.housesOn[house] = true
  mark(lights, house, ON, fade)
}

function apply(lights: Lights, { house, kind, moment }: Change): void {
  const fade = fadeOf(moment)
  if (kind === 'on') light(lights, house, fade)
  if (kind === 'off') {
    lights.housesOn[house] = false
    mark(lights, house, ON, fade)
  }
  if (kind === 'party') {
    lights.partyEffect[house] = partyEffect(lights)
    light(lights, house, fade)
    mark(lights, house, LOOK, fade)
  }
  if (kind === 'party_end') {
    lights.partyEffect[house] = null
    mark(lights, house, LOOK, fade)
  }
}

const clockText = (minute: number) =>
  `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`

/**
 * Today's moments as the status reports them.
 * @param lights The lights.
 */
export function lightsSky(lights: Lights): LightsSky {
  const { clock, config } = lights
  const dusk = duskMinute(config, clock)
  const cloud =
    config.moments.dusk.weather &&
    clock.cloudCover !== null &&
    clock.cloudCover >= 0 &&
    clock.cloudCover <= PERCENT_LIMIT
      ? clock.cloudCover
      : null
  return {
    moment: momentNow(lights.moments),
    sunset:
      clock.known && clock.sunset !== null ? clockText(clock.sunset) : null,
    dusk: dusk === null ? null : clockText(dusk),
    cloud_cover: cloud,
  }
}

/**
 * Run the moments for a clock, like the firmware's lights_tick_moments.
 * @param lights The lights.
 * @param clock The clocks and the sky.
 * @returns Whether a house changed or the status's sky did.
 */
export function tickMoments(lights: Lights, clock: MomentsClock): boolean {
  const before = JSON.stringify(lightsSky(lights))
  lights.clock = clock
  const changes = stepMoments(
    lights.moments,
    lights.config,
    clock,
    lights.housesOn
  )
  for (const change of changes) apply(lights, change)
  return changes.length > 0 || JSON.stringify(lightsSky(lights)) !== before
}

/**
 * Start a party in a house now.
 * @param lights The lights.
 * @param index The house, from 0.
 * @param now The gateway's clock.
 */
export function partyHouse(lights: Lights, index: number, now: number): void {
  const on = lights.villageOn && (lights.housesOn[index] ?? false)
  const changes = startParty(lights.moments, lights.config, index, on, now)
  for (const change of changes) apply(lights, change)
}
