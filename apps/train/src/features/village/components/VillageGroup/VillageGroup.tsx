/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../../../components/RowIcon'
import settingsPath from '../../../settings/utils/settingsPath'
import useVillageBuildings from '../../hooks/useVillageBuildings'

/** The way in to the village's buildings and arranging them, with how many there are. */
export default function VillageGroup() {
  const { buildings } = useVillageBuildings()
  return (
    <List footer="The buildings on the map: their names, styles and lights, and where they stand.">
      <Row
        leading={<RowIcon name="treePine" />}
        label="Village"
        value={buildings ? `${buildings.length} buildings` : undefined}
        href={settingsPath('village')}
        accessory="chevron"
      />
    </List>
  )
}
