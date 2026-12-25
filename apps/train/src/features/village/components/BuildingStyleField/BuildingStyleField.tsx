/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { List, StatusRow } from '@loconet-web-gateway/ui'

import { STYLE_ORDER, VILLAGE_STYLES } from '../../utils/villageStyles'
import PicturePicker from '../PicturePicker'
import StyleThumb from '../StyleThumb'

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
      <StatusRow className="picture-row">
        <PicturePicker
          label="Style"
          choices={STYLE_ORDER.map((style) => ({
            value: style,
            label: VILLAGE_STYLES[style].label,
            picture: <StyleThumb style={style} mirror={building.mirror} />,
          }))}
          value={building.style}
          onChange={(style) => onChange({ ...building, style })}
        />
      </StatusRow>
    </List>
  )
}
