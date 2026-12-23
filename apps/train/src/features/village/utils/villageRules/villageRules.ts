/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  LIGHTS_HOUSE_LIMIT,
  type LightsBoard,
  type VillageBuilding,
  type VillageConfig,
  type VillageLights,
} from '@loconet-web-gateway/api'

import type { LightsErrors } from '../../../lights/utils/lightsRules'
import buildingName from '../buildingName'

interface Lit {
  building: VillageBuilding
  lights: VillageLights
  index: number
}

const end = ({ lights }: Lit) => lights.first_led + lights.led_count

const firstLed = (index: number) => `buildings.${index}.lights.first_led`

function litBuildings(buildings: readonly VillageBuilding[]): Lit[] {
  return buildings.flatMap((building, index) =>
    building.lights ? [{ building, lights: building.lights, index }] : []
  )
}

function overlapErrors(lit: readonly Lit[]): LightsErrors {
  const errors: LightsErrors = {}
  const order = [...lit].sort((a, b) => a.lights.first_led - b.lights.first_led)
  let reach: Lit | null = null
  for (const item of order) {
    if (reach && item.lights.first_led < end(reach)) {
      errors[firstLed(item.index)] =
        `Uses LEDs of ${buildingName(reach.building)}.`
    }
    if (!reach || end(item) > end(reach)) reach = item
  }
  return errors
}

function boardErrors(lit: readonly Lit[], board: LightsBoard): LightsErrors {
  const errors: LightsErrors = {}
  for (const item of lit) {
    if (end(item) > board.led_count) {
      errors[firstLed(item.index)] =
        `The Light Controller has LEDs 0 to ${board.led_count - 1}.`
    }
  }
  if (lit.length > board.segment_limit) {
    errors.buildings = `The Light Controller takes ${board.segment_limit} buildings with lights at most.`
  }
  return errors
}

/**
 * The rules across buildings that the gateway also checks: at most 32 with lights, no LED in two buildings, and while
 * the board is known, every building's LEDs on it and no more lit buildings than it has segments.
 * @param config The village layout.
 * @param board The board as the gateway last read it, or null.
 */
export default function villageRules(
  config: Pick<VillageConfig, 'buildings'>,
  board: LightsBoard | null
): LightsErrors {
  const lit = litBuildings(config.buildings)
  return {
    ...(lit.length > LIGHTS_HOUSE_LIMIT
      ? {
          buildings: `Give lights to ${LIGHTS_HOUSE_LIMIT} buildings or fewer.`,
        }
      : {}),
    ...(board ? boardErrors(lit, board) : {}),
    ...overlapErrors(lit),
  }
}
