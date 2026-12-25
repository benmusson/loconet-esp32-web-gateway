/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsBoard, VillageConfig } from '@loconet-web-gateway/api'
import { rules } from '@loconet-web-gateway/api/rules'

import formErrors, { type FormErrors } from '../../../../utils/formErrors'
import trimStrings from '../../../../utils/trimStrings'
import villageRules from '../villageRules'

const WORDS = {
  buildings: { items: 'buildings' },
  scenery: { items: 'pieces of scenery' },
  'track.pieces': { items: 'pieces of track' },
  'track.zones': { items: 'places' },
  'buildings.*.lights.look.color': { items: 'colours' },
}

/**
 * Everything wrong with the village layout, keyed by field path such as `buildings.2.lights.first_led`, in words to
 * show beside the field. Empty when it can be saved.
 * @param config The village layout.
 * @param board The lights board as the gateway last read it, or null.
 */
export default function villageErrors(
  config: VillageConfig,
  board: LightsBoard | null
): FormErrors {
  return formErrors({
    rule: rules.VillageConfig,
    value: config,
    extra: villageRules(config, board),
    words: WORDS,
  })
}

/**
 * The village layout as it is saved: its texts without the spaces round them.
 * @param config The village layout.
 */
export const villageToSave = (config: VillageConfig) =>
  trimStrings(rules.VillageConfig, config)
