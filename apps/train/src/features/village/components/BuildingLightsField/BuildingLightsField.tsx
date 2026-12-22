/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type VillageBuilding, VillageLights } from '@loconet-web-gateway/api'
import { List, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import type { Range } from '../../../../utils/configLimits'
import FindHouseRow from '../../../lights/components/FindHouseRow'

export interface BuildingLightsFieldProps {
  building: VillageBuilding
  errors: { firstLed?: string; ledCount?: string }
  findable: boolean
  onChange: (building: VillageBuilding) => void
  onEnable: (on: boolean) => void
}

const LIGHTS = VillageLights.properties

const range = (schema: { minimum?: number; maximum?: number }): Range => ({
  min: schema.minimum ?? 0,
  max: schema.maximum ?? 0,
})

function footer(lit: boolean, findable: boolean): string {
  if (!lit) {
    return 'Enable when the building has its own LEDs on the Light Controller.'
  }
  const counting =
    'LEDs count from 0 across every output of the Light Controller. A building usually has 7.'
  return findable
    ? counting
    : `${counting} It blinks once its LEDs are saved and the Light Controller is connected.`
}

/** A building's lights: whether it has any, the LEDs they use and a row that blinks them. */
export default function BuildingLightsField({
  building,
  errors,
  findable,
  onChange,
  onEnable,
}: BuildingLightsFieldProps) {
  const lights = building.lights
  const change = (next: Partial<VillageLights>) => {
    if (lights) onChange({ ...building, lights: { ...lights, ...next } })
  }
  return (
    <List header="Lights" footer={footer(lights !== null, findable)}>
      <SwitchRow
        label="Enable"
        checked={lights !== null}
        onCheckedChange={onEnable}
      />
      {lights && (
        <>
          <StepperRow
            label="First LED"
            value={lights.first_led}
            range={range(LIGHTS.first_led)}
            error={errors.firstLed}
            onValueChange={(first_led) => change({ first_led })}
          />
          <StepperRow
            label="LED count"
            value={lights.led_count}
            range={range(LIGHTS.led_count)}
            error={errors.ledCount}
            onValueChange={(led_count) => change({ led_count })}
          />
          <FindHouseRow building={building.id} ready={findable} />
        </>
      )}
    </List>
  )
}
