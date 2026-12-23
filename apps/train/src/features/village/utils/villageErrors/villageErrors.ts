/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsBoard, VillageConfig } from '@loconet-web-gateway/api'
import { rules, schemaErrors } from '@loconet-web-gateway/api/rules'

import schemaMessage, { schemaPath } from '../../../../utils/schemaMessage'
import type { LightsErrors } from '../../../lights/utils/lightsRules'
import villageRules from '../villageRules'

function trimmed(config: VillageConfig): VillageConfig {
  return {
    ...config,
    buildings: config.buildings.map((building) => ({
      ...building,
      name: building.name.trim(),
    })),
  }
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
): LightsErrors {
  const errors = villageRules(config, board)
  const tidy = trimmed(config)
  for (const error of schemaErrors(rules.VillageConfig, tidy)) {
    if (!error.path.endsWith('/lights')) {
      errors[schemaPath(error)] = schemaMessage(error, 'buildings')
    }
  }
  tidy.buildings.forEach(({ lights }, index) => {
    if (!lights) return
    for (const error of schemaErrors(rules.VillageLights, lights)) {
      errors[`buildings.${index}.lights.${schemaPath(error)}`] = schemaMessage(
        error,
        'colours'
      )
    }
  })
  return errors
}

/**
 * The village layout as it is saved: names without the spaces round them.
 * @param config The village layout.
 */
export const villageToSave = trimmed
