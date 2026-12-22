/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { Button, List, Row, Tray } from '@loconet-web-gateway/ui'

import buildingName from '../../utils/buildingName'
import BuildingFields, { type BuildingFieldsProps } from '../BuildingFields'
import './buildingSheet.css'

export interface BuildingSheetProps
  extends Omit<BuildingFieldsProps, 'building' | 'findNote'> {
  building: VillageBuilding
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onRemove: () => void
  onDone: () => void
}

/**
 * One building of the village in a sheet beside the editor's map, which stays in reach: small with just the
 * building's name and Done, or pulled up with the same fields as its settings page and a row that removes it.
 */
export default function BuildingSheet({
  building,
  detents,
  detent,
  container,
  onDetentChange,
  onRemove,
  onDone,
  ...fields
}: BuildingSheetProps) {
  return (
    <Tray
      label={buildingName(building)}
      detents={detents}
      detent={detent}
      onDetentChange={onDetentChange}
      container={container}
      className="building-sheet"
    >
      <div className="building-sheet-head">
        <h2 className="building-sheet-title">{buildingName(building)}</h2>
        <Button variant="ghost" size="sm" onClick={onDone}>
          Done
        </Button>
      </div>
      <div className="building-sheet-rows">
        <BuildingFields
          building={building}
          findNote="Save first to blink this building. It also needs the Light Controller connected."
          {...fields}
        />
        <List>
          <Row label="Remove this building" tone="danger" onClick={onRemove} />
        </List>
      </div>
    </Tray>
  )
}
