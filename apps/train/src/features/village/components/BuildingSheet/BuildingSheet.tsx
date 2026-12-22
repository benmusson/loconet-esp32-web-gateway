/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { List, Row, Sheet } from '@loconet-web-gateway/ui'

import buildingName from '../../utils/buildingName'
import BuildingFields, { type BuildingFieldsProps } from '../BuildingFields'
import './buildingSheet.css'

export interface BuildingSheetProps
  extends Omit<BuildingFieldsProps, 'building' | 'findNote'> {
  building: VillageBuilding | null
  onRemove: () => void
  onClose: () => void
}

/**
 * One building of the village in a sheet over the editor, with the same fields as its settings page and a row that
 * removes it.
 */
export default function BuildingSheet({
  building,
  onRemove,
  onClose,
  ...fields
}: BuildingSheetProps) {
  return (
    <Sheet
      label={building ? buildingName(building) : 'Building'}
      open={building !== null}
      onClose={onClose}
      className="building-sheet"
    >
      {building && (
        <>
          <h2 className="building-sheet-title">{buildingName(building)}</h2>
          <div data-vaul-no-drag>
            <BuildingFields
              building={building}
              findNote="Save first to blink this building. It also needs the Light Controller connected."
              {...fields}
            />
          </div>
          <List>
            <Row
              label="Remove this building"
              tone="danger"
              onClick={onRemove}
            />
          </List>
        </>
      )}
    </Sheet>
  )
}
