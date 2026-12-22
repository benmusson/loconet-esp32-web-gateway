/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageBuilding } from '@loconet-web-gateway/api'
import { FieldRow, List } from '@loconet-web-gateway/ui'

import { VILLAGE_STYLES } from '../../utils/villageStyles'

export interface BuildingNameFieldProps {
  building: VillageBuilding
  error?: string
  onChange: (building: VillageBuilding) => void
}

/** A building's name, its style's name showing until it has one. */
export default function BuildingNameField({
  building,
  error,
  onChange,
}: BuildingNameFieldProps) {
  return (
    <List>
      <FieldRow label="Name" error={error}>
        <input
          className="ui-row-input"
          data-align="end"
          value={building.name}
          maxLength={VillageBuilding.properties.name.maxLength}
          placeholder={VILLAGE_STYLES[building.style].label}
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          onChange={(event) =>
            onChange({ ...building, name: event.target.value })
          }
        />
      </FieldRow>
    </List>
  )
}
