/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, NavigationRow } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import AddRow from '../../components/AddRow'
import RowIcon from '../../components/RowIcon'
import useVillage from '../../features/village/hooks/useVillage'
import buildingName from '../../features/village/utils/buildingName'
import buildingStyleDetail from '../../features/village/utils/buildingStyleDetail'
import villagePath from '../../features/village/utils/villagePath'
import DetailScreen from './DetailScreen'

/**
 * The village: the way in to its layout of track and buildings, then each building with its name, its style and whether it has lights, opening
 * the map on it, and a row that adds one.
 */
export default function BuildingsPage() {
  const { buildings } = useVillage()
  const navigate = useNavigate()
  return (
    <DetailScreen title="Village">
      <List footer="Draw the track and move the buildings to where they stand in your village.">
        <NavigationRow
          leading={<RowIcon name="route" />}
          label="Layout"
          href={villagePath()}
        />
      </List>
      {buildings && (
        <List header="Buildings">
          {buildings.map((building) => (
            <NavigationRow
              key={building.id}
              label={buildingName(building)}
              detail={buildingStyleDetail(building)}
              value={building.lights ? 'Lights' : undefined}
              href={villagePath(building.id)}
            />
          ))}
          <AddRow
            label="Add a building"
            onAdd={() => navigate(villagePath('new'))}
          />
        </List>
      )}
    </DetailScreen>
  )
}
