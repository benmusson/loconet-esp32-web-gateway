/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { Button, List, NavigationRow, Tray } from '@loconet-web-gateway/ui'

import Groups from '../../../../components/Groups'
import settingsPath from '../../../settings/utils/settingsPath'
import buildingName from '../../utils/buildingName'
import BuildingDisplayField from '../BuildingDisplayField'
import BuildingRemoveField from '../BuildingRemoveField'
import BuildingStyleField from '../BuildingStyleField'
import './buildingSheet.css'

export interface BuildingSheetProps {
  building: VillageBuilding
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onChange: (building: VillageBuilding) => void
  onRemove: () => void
  onDone: () => void
}

/**
 * The building picked on the map, in a card beside it that keeps the map in reach: small with its name and Done, or
 * pulled up with what placing it needs (its style, flipped or not, removing it) and Details, which opens the same
 * page the settings show for it.
 */
export default function BuildingSheet({
  building,
  detents,
  detent,
  container,
  onDetentChange,
  onChange,
  onRemove,
  onDone,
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
      <Groups className="building-sheet-groups">
        <BuildingStyleField building={building} onChange={onChange} />
        <BuildingDisplayField building={building} onChange={onChange} />
        <List footer="Its name and lights.">
          <NavigationRow
            label="Details"
            href={settingsPath('village', building.id)}
          />
        </List>
        <BuildingRemoveField onRemove={onRemove} />
      </Groups>
    </Tray>
  )
}
