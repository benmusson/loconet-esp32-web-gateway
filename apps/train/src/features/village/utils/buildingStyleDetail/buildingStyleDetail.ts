/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import { VILLAGE_STYLES } from '../villageStyles'

/**
 * A building's style to show beside its name, such as `Inn`, or nothing when the name already is the style's.
 * @param building The building.
 */
export default function buildingStyleDetail({
  name,
  style,
}: Pick<VillageBuilding, 'name' | 'style'>): string | undefined {
  return name.trim() ? VILLAGE_STYLES[style].label : undefined
}
