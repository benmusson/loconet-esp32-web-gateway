/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  LightsBoard,
  LightsConfig,
  LightsWled,
  VillageConfig,
} from '@loconet-web-gateway/api'

import type { LightsHouse, LightsSetup } from './types.ts'

const HOUSE_LIMIT = 32

const end = ({ lights }: LightsHouse) => lights.first_led + lights.led_count

function housesOverlap({ houses }: LightsSetup): boolean {
  const sorted = [...houses].sort(
    (a, b) => a.lights.first_led - b.lights.first_led
  )
  return sorted.some(
    (house, index) =>
      index > 0 && end(sorted[index - 1]) > house.lights.first_led
  )
}

/**
 * The board with the buildings that have lights, in order of their first LED, as the firmware composes them.
 * @param settings The board's settings.
 * @param village The village layout.
 */
export function composeLights(
  settings: LightsConfig,
  village: VillageConfig
): { setup: LightsSetup; problem: string | null } {
  const houses = village.buildings
    .flatMap(({ id, lights }) => (lights ? [{ building: id, lights }] : []))
    .sort(
      (a, b) =>
        a.lights.first_led - b.lights.first_led || a.building - b.building
    )
  const problem =
    houses.length > HOUSE_LIMIT
      ? `More than ${HOUSE_LIMIT} buildings have lights`
      : null
  return {
    setup: {
      wled: settings.wled,
      location: settings.location,
      moments: settings.moments,
      houses: problem ? [] : houses,
    },
    problem,
  }
}

/**
 * What is wrong with the board's settings on their own, in the words the gateway answers with, or null.
 * @param wled The board's settings.
 */
export const wledProblem = (wled: LightsWled): string | null =>
  wled.enabled && wled.address === '' ? 'Enter the board’s address' : null

/**
 * What stops the lights being used, in the words the gateway answers with, or null.
 * @param setup The board and the houses.
 * @param board The board's facts once connected, to check against.
 */
export function lightsConfigProblem(
  setup: LightsSetup,
  board: LightsBoard | null
): string | null {
  const wled = wledProblem(setup.wled)
  if (wled) return wled
  if (housesOverlap(setup)) return 'Two houses share LEDs'
  if (board && setup.houses.some((house) => end(house) > board.led_count)) {
    return "A house goes past the board's last LED"
  }
  if (board && setup.houses.length > board.segment_limit) {
    return 'More houses than the board has segments'
  }
  return null
}
