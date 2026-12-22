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
 * Switch one house's lights on or off.
 * @param house The house, counted from 1.
 * @param on Whether it is lit.
 */
export async function switchHouse(house: number, on: boolean) {
  receive(await gateway.switchHouse(house, { on }))
}

/**
 * Blink one house white for a few seconds, to see which it is.
 * @param house The house, counted from 1.
 */
export async function findHouse(house: number) {
  receive(await gateway.findHouse(house))
}

/**
 * Save the lights board and the houses, and keep what the gateway returns.
 * @param config The configuration to save.
 */
export async function saveLightsSettings(config: LightsConfig) {
  queryClient.setQueryData(
    lightsSettingsQuery.queryKey,
    await gateway.setLightsSettings(config)
  )
}
