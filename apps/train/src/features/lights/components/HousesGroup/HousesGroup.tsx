/* SPDX-License-Identifier: GPL-3.0-or-later */
import { LightsConfig, type LightsHouse } from '@loconet-web-gateway/api'
import { List, Row } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import AddRow from '../../../../components/AddRow'
import settingsPath from '../../../settings/utils/settingsPath'
import ledSpan from '../../utils/ledSpan'
import { houseName, type LightsErrors } from '../../utils/lightsRules'
import newHouse from '../../utils/newHouse'

export interface HousesGroupProps {
  houses: LightsHouse[]
  errors: LightsErrors
  onChange: (houses: LightsHouse[]) => void
}

const HOUSE_LIMIT = LightsConfig.properties.houses.maxItems ?? 0

/**
 * The houses with their own LEDs, each with the LEDs it uses and opening its own page, and a row to add another
 * after the last LED in use.
 */
export default function HousesGroup({
  houses,
  errors,
  onChange,
}: HousesGroupProps) {
  const navigate = useNavigate()
  const add = () => {
    onChange([...houses, newHouse(houses)])
    navigate(settingsPath('lights', 'houses', houses.length + 1))
  }
  return (
    <List
      header="Houses"
      footer={
        <>
          <p>
            Each house is a set of LEDs in a row, counted from 0 across every
            output of the board, as WLED counts them.
          </p>
          {errors.houses && <p className="settings-error">{errors.houses}</p>}
        </>
      }
    >
      {houses.map((house, index) => {
        const number = index + 1
        const wrong = Object.keys(errors).some((path) =>
          path.startsWith(`houses.${index}.`)
        )
        return (
          <Row
            key={number}
            label={houseName(house, index)}
            value={ledSpan(house)}
            href={settingsPath('lights', 'houses', number)}
            accessory="chevron"
            error={wrong ? 'Something here needs fixing.' : undefined}
          />
        )
      })}
      {houses.length < HOUSE_LIMIT && (
        <AddRow label="Add a house" onAdd={add} />
      )}
    </List>
  )
}
