/* SPDX-License-Identifier: GPL-3.0-or-later */

import { TRAIN_ZONE_LIMIT, type TrainZone } from '@loconet-web-gateway/api'
import { List, NavigationRow } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'
import AddRow from '../../../../components/AddRow'
import PlaceBadge from '../../../../components/PlaceBadge'
import errorsUnder, { needsFixing } from '../../../../utils/errorsUnder'
import type { FormErrors } from '../../../../utils/formErrors'
import numberedZones from '../../../../utils/numberedZones'
import newZone from '../../utils/newZone'
import placeName from '../../utils/placeName'
import settingsPath from '../../utils/settingsPath'

export interface PlacesGroupProps {
  zones: TrainZone[]
  errors: FormErrors
  onChange: (zones: TrainZone[]) => void
}

/**
 * The places round the loop in the order the train passes them, the stations marked, each
 * opening its own page, and a row to add another.
 */
export default function PlacesGroup({
  zones,
  errors,
  onChange,
}: PlacesGroupProps) {
  const navigate = useNavigate()
  const add = () => {
    onChange([...zones, newZone(zones)])
    navigate(settingsPath('places', zones.length + 1))
  }
  return (
    <List
      header="Places and stations"
      footer={
        <>
          <p>
            In the order the train passes them going forward. The train slows
            down in the place before a station by itself.
          </p>
          {errors.zones && <p className="settings-error">{errors.zones}</p>}
        </>
      }
    >
      {numberedZones(zones).map(({ zone, number }) => (
        <NavigationRow
          key={number}
          leading={<PlaceBadge number={number} station={zone.station} />}
          label={placeName(zone, number)}
          value={zone.station ? 'Station' : undefined}
          href={settingsPath('places', number)}
          error={needsFixing(errorsUnder(errors, `zones.${number - 1}.`))}
        />
      ))}
      {zones.length < TRAIN_ZONE_LIMIT && (
        <AddRow label="Add a place" onAdd={add} />
      )}
    </List>
  )
}
