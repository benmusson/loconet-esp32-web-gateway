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
 * The lights settings the simulator starts with: the schema's defaults with `--fresh`, otherwise the stand-in board
 * as a preset nobody has saved yet, as a gateway that found its board by itself would have.
 * @param flags The simulator's flags.
 * @param address The stand-in board's address.
 */
export const createLightsStore = (
  flags: Flags,
  address: string
): LightsStore =>
  flags('fresh')
    ? { saved: false, config: Value.Create(LightsConfig) }
    : { saved: false, config: { wled: { enabled: true, address } } }
