/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../components/RowIcon'
import settingsPath from '../../features/settings/utils/settingsPath'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import buildingName from '../../features/village/utils/buildingName'
import villagePath from '../../features/village/utils/villagePath'
import { VILLAGE_STYLES } from '../../features/village/utils/villageStyles'
import DetailScreen from './DetailScreen'

/**
 * The village's buildings, each with its name and style (the style alone for one without a name) and opening its own
 * page, and the way in to arranging them on
 * the map.
 */
export default function BuildingsPage() {
  const { value, saveError } = useVillageDraft()
  return (
    <DetailScreen title="Village">
      <ErrorText error={saveError} />
      <List footer="Move the buildings on the map to where they stand in your village.">
        <Row
          leading={<RowIcon name="treePine" />}
          label="Arrange"
          href={villagePath()}
          accessory="chevron"
        />
      </List>
      {value && (
        <List header="Buildings">
          {value.buildings.map((building) => (
            <Row
              key={building.id}
              label={buildingName(building)}
              value={
                building.name.trim()
                  ? VILLAGE_STYLES[building.style].label
                  : undefined
              }
              href={settingsPath('village', building.id)}
              accessory="chevron"
            />
          ))}
        </List>
      )}
    </DetailScreen>
  )
}
