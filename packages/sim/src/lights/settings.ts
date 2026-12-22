/* SPDX-License-Identifier: GPL-3.0-or-later */

import { LightsConfig } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

import type { Flags } from '../train/settings.ts'

/** The saved lights settings, as `GET /api/lights/settings` returns them. */
export interface LightsStore {
  saved: boolean
  config: LightsConfig
}

/**
 * The lights settings the simulator starts with: the schema's defaults with `--fresh`, the stand-in board
 * otherwise.
 * @param flags The simulator's flags.
 * @param address The stand-in board's address.
 */
export const createLightsStore = (
  flags: Flags,
  address: string
): LightsStore =>
  flags('fresh')
    ? { saved: false, config: Value.Create(LightsConfig) }
    : { saved: true, config: { wled: { enabled: true, address } } }
