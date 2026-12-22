/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { List, SwitchRow } from '@loconet-web-gateway/ui'

export interface BuildingDisplayFieldProps {
  building: VillageBuilding
  onChange: (building: VillageBuilding) => void
}

/** How a building is drawn on the map beyond its style: flipped left to right or not. */
export default function BuildingDisplayField({
  building,
  onChange,
}: BuildingDisplayFieldProps) {
  return (
    <List header="Display">
      <SwitchRow
        label="Flip left to right"
        checked={building.mirror}
        onCheckedChange={(mirror) => onChange({ ...building, mirror })}
      />
    </List>
  )
}
