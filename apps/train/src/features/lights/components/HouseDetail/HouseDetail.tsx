/* SPDX-License-Identifier: GPL-3.0-or-later */
import { LightsHouse } from '@loconet-web-gateway/api'
import { List, Row, SelectField } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import type { Range } from '../../../../utils/configLimits'
import type { DrawnHouse } from '../../../village/utils/drawnHouses'
import buildingChoices, { NO_BUILDING } from '../../utils/buildingChoices'
import type { LightsErrors } from '../../utils/lightsRules'
import FindHouseRow from '../FindHouseRow'

export interface HouseDetailProps {
  houses: LightsHouse[]
  index: number
  drawn: readonly DrawnHouse[]
  errors: LightsErrors
  findable: boolean
  onChange: (house: LightsHouse) => void
  onRemove: () => void
}

const fields = LightsHouse.properties

const range = (schema: { minimum?: number; maximum?: number }): Range => ({
  min: schema.minimum ?? 0,
  max: schema.maximum ?? 0,
})

/**
 * One house with its own LEDs: its name, the LEDs it uses, the house on the village map that shows it, a row that
 * blinks it to check the LEDs, and a row that removes it.
 */
export default function HouseDetail({
  houses,
  index,
  drawn,
  errors,
  findable,
  onChange,
  onRemove,
}: HouseDetailProps) {
  const house = houses[index]
  const error = (field: string) => errors[`houses.${index}.${field}`]
  return (
    <>
      <List footer="LEDs count from 0 across every output of the board. A house usually has 7: one in the middle and six round it.">
        <Row label="Name" field error={error('name')}>
          <input
            className="ui-row-input"
            data-align="end"
            value={house.name}
            maxLength={fields.name.maxLength}
            placeholder={`House ${index + 1}`}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={error('name') ? true : undefined}
            onChange={(event) =>
              onChange({ ...house, name: event.target.value })
            }
          />
        </Row>
        <StepperRow
          label="First LED"
          value={house.first_led}
          range={range(fields.first_led)}
          error={error('first_led')}
          onValueChange={(first_led) => onChange({ ...house, first_led })}
        />
        <StepperRow
          label="LEDs"
          value={house.led_count}
          range={range(fields.led_count)}
          error={error('led_count')}
          onValueChange={(led_count) => onChange({ ...house, led_count })}
        />
      </List>
      <List footer="Tap this house on the village map to switch its lights, and see them there.">
        <Row label="On the map" field>
          <SelectField
            label="On the map"
            value={house.building ?? NO_BUILDING}
            options={buildingChoices(drawn, houses, index)}
            onChange={(building) =>
              onChange({
                ...house,
                building: building === NO_BUILDING ? null : building,
              })
            }
          />
        </Row>
      </List>
      <List footer="The house blinks white for 3 seconds, then goes back to how it was. It needs the board connected and the house saved.">
        <FindHouseRow house={index + 1} ready={findable} />
      </List>
      <List>
        <Row label="Remove this house" tone="danger" onClick={onRemove} />
      </List>
    </>
  )
}
