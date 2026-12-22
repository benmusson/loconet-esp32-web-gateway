/* SPDX-License-Identifier: GPL-3.0-or-later */
import EntryCard from '../../../../components/EntryCard'
import villagePath from '../../utils/villagePath'

/** The way into arranging the village from home, so the map matches the real one. */
export default function VillageEntry() {
  return (
    <EntryCard
      to={villagePath()}
      icon="treePine"
      title="Arrange the village"
      detail="Move the buildings and give them lights"
    />
  )
}
