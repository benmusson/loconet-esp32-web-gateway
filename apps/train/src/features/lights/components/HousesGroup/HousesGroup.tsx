/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { VillageBuilding } from '@loconet-web-gateway/api'
import { List, NavigationRow } from '@loconet-web-gateway/ui'
import AddRow from '../../../../components/AddRow'
import type { FormErrors } from '../../../../utils/formErrors'
import buildingName from '../../../village/utils/buildingName'
import villagePath from '../../../village/utils/villagePath'
import ledSpan from '../../utils/ledSpan'

export interface HousesGroupProps {
  buildings: VillageBuilding[]
  errors: FormErrors
  onAssign: () => void
}

/**
 * The village's buildings with their own LEDs, each with the LEDs it uses and opening its own page, and a row that
 * gives another building lights.
 */
export default function HousesGroup({
  buildings,
  errors,
  onAssign,
}: HousesGroupProps) {
  return (
    <List
      header="Buildings"
      footer={
        <>
          <p>
            Each lit building is a set of LEDs in a row, counted from 0 across
            every output of the Light Controller, as WLED counts them.
          </p>
          {errors.buildings && (
            <p className="settings-error">{errors.buildings}</p>
          )}
        </>
      }
    >
      {buildings.map((building, index) =>
        building.lights ? (
          <NavigationRow
            key={building.id}
            label={buildingName(building)}
            value={ledSpan(building.lights)}
            href={villagePath(building.id)}
            error={
              Object.keys(errors).some((path) =>
                path.startsWith(`buildings.${index}.`)
              )
                ? 'Something here needs fixing.'
                : undefined
            }
          />
        ) : null
      )}
      <AddRow label="Assign" onAdd={onAssign} />
    </List>
  )
}
