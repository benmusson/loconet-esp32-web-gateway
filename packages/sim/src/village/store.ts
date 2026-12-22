/* SPDX-License-Identifier: GPL-3.0-or-later */

import { VillageConfig, type VillageSettings } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

import type { Flags } from '../train/settings.ts'
import example from './example.json' with { type: 'json' }

/**
 * An example village: the app's own layout of the Dickens' Village, with six lit buildings of seven LEDs each.
 */
export const exampleVillage = (): VillageConfig =>
  Value.Parse(VillageConfig, structuredClone(example))

/**
 * The village layout the simulator starts with: none saved with `--fresh`, so the app draws its own, and the example
 * otherwise.
 * @param flags The simulator's flags.
 */
export const createVillageStore = (flags: Flags): VillageSettings =>
  flags('fresh')
    ? { saved: false, config: Value.Create(VillageConfig) }
    : { saved: true, config: exampleVillage() }

/**
 * What stops a village layout being used on its own, in the words the gateway answers with, or null.
 * @param config The layout.
 */
export function villageProblem(config: VillageConfig): string | null {
  const ids = new Set(config.buildings.map(({ id }) => id))
  return ids.size === config.buildings.length
    ? null
    : 'Two buildings share an id'
}
