/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type LightsConfig, LightsHouse } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

export function house(
  name: string,
  first_led: number,
  overrides: Partial<LightsHouse> = {}
): LightsHouse {
  return { ...Value.Create(LightsHouse), name, first_led, ...overrides }
}

export function lightsConfig(houses: LightsHouse[]): LightsConfig {
  return { wled: { enabled: true, address: 'wled-village.local' }, houses }
}
