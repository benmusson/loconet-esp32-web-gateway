/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../../../components/RowIcon'
import useVillageBuildings from '../../hooks/useVillageBuildings'
import villagePath from '../../utils/villagePath'

/** The way in to arranging the village, with how many buildings it has. */
export default function VillageGroup() {
  const { buildings } = useVillageBuildings()
  return (
    <List footer="Move the map’s buildings to where they stand in your village, change their style and give them lights.">
      <Row
        leading={<RowIcon name="treePine" />}
        label="Village"
        value={buildings ? `${buildings.length} buildings` : undefined}
        href={villagePath()}
        accessory="chevron"
      />
    </List>
  )
}
