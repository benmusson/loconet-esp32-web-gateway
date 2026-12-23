/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type VillageConfig } from '@loconet-web-gateway/api'
import { rules } from '@loconet-web-gateway/api/rules'

/**
 * A village layout read from a file, brought up to date: one saved before the track was part of it gets the default
 * loop, and one saved before scenery leaves the app to lay out its own. Null when it is not a layout the gateway
 * takes.
 * @param value The parsed layout.
 */
export default function upgradeVillage(value: unknown): VillageConfig | null {
  const layout =
    typeof value === 'object' && value !== null
      ? { track: DEFAULT_TRACK, scenery: [], scenery_saved: false, ...value }
      : value
  return rules.VillageConfig.check(layout) ? (layout as VillageConfig) : null
}
