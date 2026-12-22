/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageBuilding, VillageLights } from '@loconet-web-gateway/api'
import { List, Row } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import type { Range } from '../../../../utils/configLimits'
import type { LightsErrors } from '../../utils/lightsRules'
import FindHouseRow from '../FindHouseRow'

export interface HouseDetailProps {
  building: VillageBuilding
  lights: VillageLights
  index: number
  errors: LightsErrors
  findable: boolean
  placeholder: string
  onChange: (building: VillageBuilding) => void
  onArrange: () => void
  onRemove: () => void
}

const fields = VillageLights.properties

const range = (schema: { minimum?: number; maximum?: number }): Range => ({
  min: schema.minimum ?? 0,
  max: schema.maximum ?? 0,
})

/**
 * One building with its own LEDs: its name, the LEDs it uses, a row that blinks it to check the LEDs, a row that
 * shows it in the village, and a row that takes its lights away.
 */
export default function HouseDetail({
  building,
  lights,
  index,
  errors,
  findable,
  placeholder,
  onChange,
  onArrange,
  onRemove,
}: HouseDetailProps) {
  const error = (field: string) => errors[`buildings.${index}.${field}`]
  const change = (next: Partial<VillageLights>) =>
    onChange({ ...building, lights: { ...lights, ...next } })
  return (
    <>
      <List footer="LEDs count from 0 across every output of the board. A house usually has 7: one in the middle and six round it.">
        <Row label="Name" field error={error('name')}>
          <input
            className="ui-row-input"
            data-align="end"
            value={building.name}
            maxLength={VillageBuilding.properties.name.maxLength}
            placeholder={placeholder}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={error('name') ? true : undefined}
            onChange={(event) =>
              onChange({ ...building, name: event.target.value })
            }
          />
        </Row>
        <StepperRow
          label="First LED"
          value={lights.first_led}
          range={range(fields.first_led)}
          error={error('lights.first_led')}
          onValueChange={(first_led) => change({ first_led })}
        />
        <StepperRow
          label="LEDs"
          value={lights.led_count}
          range={range(fields.led_count)}
          error={error('lights.led_count')}
          onValueChange={(led_count) => change({ led_count })}
        />
      </List>
      <List footer="The house blinks white for 3 seconds, then goes back to how it was. It needs the board connected and the house saved.">
        <FindHouseRow building={building.id} ready={findable} />
      </List>
      <List footer="Tap it on the village map to switch its lights.">
        <Row
          label="Show in the village"
          accessory="chevron"
          onClick={onArrange}
        />
      </List>
      <List>
        <Row label="Take its lights away" tone="danger" onClick={onRemove} />
      </List>
    </>
  )
}
