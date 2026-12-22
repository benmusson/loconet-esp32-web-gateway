/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { Button, Tray } from '@loconet-web-gateway/ui'

import Groups from '../../../../components/Groups'
import buildingName from '../../utils/buildingName'
import BuildingDisplayField from '../BuildingDisplayField'
import BuildingLightsField from '../BuildingLightsField'
import BuildingNameField from '../BuildingNameField'
import BuildingRemoveField from '../BuildingRemoveField'
import BuildingStyleField from '../BuildingStyleField'
import './buildingSheet.css'

export interface BuildingSheetProps {
  building: VillageBuilding
  index: number
  errors: Record<string, string>
  findable: boolean
  focusName: boolean
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onChange: (building: VillageBuilding, typing?: boolean) => void
  onEnableLights: (on: boolean) => void
  onRemove: () => void
  onDone: () => void
}

/**
 * Everything about the building picked on the map, in a sheet below it that keeps the map in reach: its name and
 * style when small, then how it is drawn, its lights and a row that removes it. It moves by dragging it on the map.
 */
export default function BuildingSheet({
  building,
  index,
  errors,
  findable,
  focusName,
  detents,
  detent,
  container,
  onDetentChange,
  onChange,
  onEnableLights,
  onRemove,
  onDone,
}: BuildingSheetProps) {
  const error = (field: string) => errors[`buildings.${index}.${field}`]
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
        <BuildingNameField
          building={building}
          error={error('name')}
          focus={focusName}
          onChange={(next) => onChange(next, true)}
        />
        <BuildingStyleField building={building} onChange={onChange} />
        <BuildingDisplayField building={building} onChange={onChange} />
        <BuildingLightsField
          building={building}
          errors={{
            firstLed: error('lights.first_led'),
            ledCount: error('lights.led_count'),
          }}
          findable={findable}
          onChange={onChange}
          onEnable={onEnableLights}
        />
        <BuildingRemoveField onRemove={onRemove} />
      </Groups>
    </Tray>
  )
}
