/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import { VILLAGE_STYLES } from '../villageStyles'

/**
 * A building's name as the app shows it, or its style's, such as `Inn`, when it has none.
 * @param building The building.
 */
export default function buildingName({
  name,
  style,
}: Pick<VillageBuilding, 'name' | 'style'>): string {
  return name.trim() || VILLAGE_STYLES[style].label
}
