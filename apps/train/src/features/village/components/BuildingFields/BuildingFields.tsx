/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageBuilding, VillageLights } from '@loconet-web-gateway/api'
import { List, Row, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import type { Range } from '../../../../utils/configLimits'
import FindHouseRow from '../../../lights/components/FindHouseRow'
import { VILLAGE_STYLES } from '../../utils/villageStyles'
import StylePicker from '../StylePicker'
import './buildingFields.css'

export interface BuildingFieldsProps {
  building: VillageBuilding
  index: number
  errors: Record<string, string>
  findable: boolean
  findNote: string
  onChange: (building: VillageBuilding, typing?: boolean) => void
  onLights: (on: boolean) => void
}

const LIGHTS = VillageLights.properties

const range = (schema: { minimum?: number; maximum?: number }): Range => ({
  min: schema.minimum ?? 0,
  max: schema.maximum ?? 0,
})

/**
 * Everything about one building, the same on its settings page and in the village editor: its name, its style picked
 * from pictures, how it is shown, and its lights with the LEDs they use and a row that blinks them.
 */
export default function BuildingFields({
  building,
  index,
  errors,
  findable,
  findNote,
  onChange,
  onLights,
}: BuildingFieldsProps) {
  const error = (field: string) => errors[`buildings.${index}.${field}`]
  const lights = building.lights
  const changeLights = (next: Partial<VillageLights>) => {
    if (lights) onChange({ ...building, lights: { ...lights, ...next } })
  }
  return (
    <div className="building-fields">
      <List>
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
      <section className="building-fields-style">
        <h3 className="building-fields-header">Style</h3>
        <StylePicker
          style={building.style}
          mirror={building.mirror}
          onChange={(style) => onChange({ ...building, style })}
        />
      </section>
      <List header="Display">
        <SwitchRow
          label="Flip left to right"
          checked={building.mirror}
          onCheckedChange={(mirror) => onChange({ ...building, mirror })}
        />
      </List>
      <List
        header="Lights"
        footer={
          lights
            ? 'LEDs count from 0 across every output of the Light Controller. A building usually has 7.'
            : 'Enable when the building has its own LEDs on the Light Controller.'
        }
      >
        <SwitchRow
          label="Enable"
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
              label="LED count"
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
        <p className="building-fields-note">{findNote}</p>
      )}
    </div>
  )
}
