/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { List, Row } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import AddRow from '../../../../components/AddRow'
import PlaceBadge from '../../../../components/PlaceBadge'
import { ZONE_LIMIT } from '../../../../utils/configLimits'
import numberedZones from '../../../../utils/numberedZones'
import type { ConfigErrors } from '../../../../utils/validateConfig'
import newZone from '../../utils/newZone'
import settingsPath from '../../utils/settingsPath'

export interface PlacesGroupProps {
  zones: TrainZone[]
  errors: ConfigErrors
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
      {numberedZones(zones).map(({ zone, number }) => {
        const wrong = Object.keys(errors).some((path) =>
          path.startsWith(`zones.${number - 1}.`)
        )
        return (
          <Row
            key={number}
            leading={<PlaceBadge number={number} station={zone.station} />}
            label={zone.name.trim() || `Place ${number}`}
            value={zone.station ? 'Station' : undefined}
            href={settingsPath('places', number)}
            accessory="chevron"
            error={wrong ? 'Something here needs fixing.' : undefined}
          />
        )
      })}
      {zones.length < ZONE_LIMIT && <AddRow label="Add a place" onAdd={add} />}
    </List>
  )
}
