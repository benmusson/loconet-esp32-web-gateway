/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { List, NavigationRow } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import AddRow from '../../../../components/AddRow'
import RowIcon from '../../../../components/RowIcon'
import { ZONE_LIMIT } from '../../../../utils/configLimits'
import { trackEditorPath } from '../../../village/utils/villagePath'
import useUnassignedSections from '../../hooks/useUnassignedSections'
import newZone from '../../utils/newZone'
import settingsPath from '../../utils/settingsPath'

export interface SectionsGroupProps {
  zones: TrainZone[]
  onChange: (zones: TrainZone[]) => void
}

/**
 * Below the places: the way to learn the track, and while the train has passed sections no place uses, each of them
 * with a row that adds it as a place at the end.
 */
export default function SectionsGroup({ zones, onChange }: SectionsGroupProps) {
  const navigate = useNavigate()
  const unassigned = useUnassignedSections(zones)
  const room = zones.length < ZONE_LIMIT
  return (
    <>
      {unassigned.length > 0 && (
        <List
          header="Sections with no place"
          footer="The train passed these sections, but no place uses them. Learn the track to put every section in order, or add one at the end of the list."
        >
          {unassigned.map((address) =>
            room ? (
              <AddRow
                key={address}
                label={`Add Section ${address}`}
                onAdd={() => {
                  onChange([...zones, newZone(zones, address)])
                  navigate(settingsPath('places', zones.length + 1))
                }}
              />
            ) : null
          )}
        </List>
      )}
      <List footer="The train runs round twice and finds every section in order.">
        <NavigationRow
          leading={<RowIcon name="route" />}
          label="Learn the track"
          href={trackEditorPath()}
        />
      </List>
    </>
  )
}
