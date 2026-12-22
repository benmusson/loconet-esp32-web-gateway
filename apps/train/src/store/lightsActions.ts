/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsConfig, LightsStatus } from '@loconet-web-gateway/api'
import { gateway, lightsSettingsQuery } from '@loconet-web-gateway/common'

import { dispatch } from './live'
import { queryClient } from './queryClient'

function receive(lights: LightsStatus) {
  dispatch({ type: 'lightsResponse', lights })
}

/**
 * Switch the whole village's lights on or off. Houses keep their own switches.
 * @param on Whether the village is lit.
 */
export async function switchVillage(on: boolean) {
  receive(await gateway.switchLights({ on }))
}

/**
 * Switch one building's lights on or off.
 * @param building The building's id.
 * @param on Whether it is lit.
 */
export async function switchHouse(building: number, on: boolean) {
  receive(await gateway.switchBuilding(building, { on }))
}

/**
 * Blink one building's lights white for a few seconds, to see which they are.
 * @param building The building's id.
 */
export async function findHouse(building: number) {
  receive(await gateway.findBuilding(building))
}

/**
 * Save the lights board, and keep what the gateway returns.
 * @param config The configuration to save.
 */
export async function saveLightsSettings(config: LightsConfig) {
  queryClient.setQueryData(
    lightsSettingsQuery.queryKey,
    await gateway.setLightsSettings(config)
  )
}

/**
 * Start a house party in one building now.
 * @param building The building's id.
 */
export async function startParty(building: number) {
  receive(await gateway.startHouseParty(building))
}
