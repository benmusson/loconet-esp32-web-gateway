/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { List, StatusRow } from '@loconet-web-gateway/ui'

import StylePicker from '../StylePicker'

export interface BuildingStyleFieldProps {
  building: VillageBuilding
  onChange: (building: VillageBuilding) => void
}

/** A building's style, picked from a picture of each. */
export default function BuildingStyleField({
  building,
  onChange,
}: BuildingStyleFieldProps) {
  return (
    <List header="Style">
      <StatusRow className="style-row">
        <StylePicker
          style={building.style}
          mirror={building.mirror}
          onChange={(style) => onChange({ ...building, style })}
        />
      </StatusRow>
    </List>
  )
}
