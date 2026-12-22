/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageBuilding, VillageLights } from '@loconet-web-gateway/api'
import { List, Row, Sheet, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import type { Range } from '../../../../utils/configLimits'
import FindHouseRow from '../../../lights/components/FindHouseRow'
import buildingName from '../../utils/buildingName'
import { VILLAGE_STYLES } from '../../utils/villageStyles'
import StylePicker from '../StylePicker'
import './buildingSheet.css'

export interface BuildingSheetProps {
  building: VillageBuilding | null
  index: number
  errors: Record<string, string>
  findable: boolean
  onChange: (building: VillageBuilding, typing?: boolean) => void
  onLights: (on: boolean) => void
  onRemove: () => void
  onClose: () => void
}

const LIGHTS = VillageLights.properties

const range = (schema: { minimum?: number; maximum?: number }): Range => ({
  min: schema.minimum ?? 0,
  max: schema.maximum ?? 0,
})

/**
 * One building of the village in a sheet: its style picked from pictures, flipped or not, its name, whether it has
 * lights and which LEDs, a row that blinks them, and a row that removes it.
 */
export default function BuildingSheet({
  building,
  index,
  errors,
  findable,
  onChange,
  onLights,
  onRemove,
  onClose,
}: BuildingSheetProps) {
  const error = (field: string) => errors[`buildings.${index}.${field}`]
  const lights = building?.lights ?? null
  const changeLights = (next: Partial<VillageLights>) => {
    if (building && lights) {
      onChange({ ...building, lights: { ...lights, ...next } })
    }
  }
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
          <StylePicker
            style={building.style}
            mirror={building.mirror}
            onChange={(style) => onChange({ ...building, style })}
          />
          <div className="building-sheet-rows" data-vaul-no-drag>
            <List>
              <SwitchRow
                label="Flip left to right"
                checked={building.mirror}
                onCheckedChange={(mirror) => onChange({ ...building, mirror })}
              />
              <Row label="Name" field error={error('name')}>
                <input
                  className="ui-row-input"
                  data-align="end"
                  value={building.name}
                  maxLength={VillageBuilding.properties.name.maxLength}
                  placeholder={VILLAGE_STYLES[building.style].label}
                  autoComplete="off"
                  enterKeyHint="done"
                  aria-invalid={error('name') ? true : undefined}
                  onChange={(event) =>
                    onChange({ ...building, name: event.target.value }, true)
                  }
                />
              </Row>
            </List>
            <List
              header="Lights"
              footer={
                lights
                  ? 'LEDs count from 0 across every output of the board. A house usually has 7.'
                  : 'Give it lights when it has its own LEDs on the lights board.'
              }
            >
              <SwitchRow
                label="Has its own lights"
                checked={lights !== null}
                onCheckedChange={onLights}
              />
              {lights && (
                <>
                  <StepperRow
                    label="First LED"
                    value={lights.first_led}
                    range={range(LIGHTS.first_led)}
                    error={error('lights.first_led')}
                    onValueChange={(first_led) => changeLights({ first_led })}
                  />
                  <StepperRow
                    label="LEDs"
                    value={lights.led_count}
                    range={range(LIGHTS.led_count)}
                    error={error('lights.led_count')}
                    onValueChange={(led_count) => changeLights({ led_count })}
                  />
                  <FindHouseRow building={building.id} ready={findable} />
                </>
              )}
            </List>
            {lights && !findable && (
              <p className="building-sheet-note">
                Save first to blink this house. It also needs the lights board
                connected.
              </p>
            )}
            <List>
              <Row
                label="Remove this building"
                tone="danger"
                onClick={onRemove}
              />
            </List>
          </div>
        </>
      )}
    </Sheet>
  )
}
