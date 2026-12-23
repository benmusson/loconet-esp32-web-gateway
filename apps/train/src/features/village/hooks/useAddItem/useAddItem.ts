/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../../utils/geometry'
import type { TrackPieces } from '../../../track/hooks/useTrackPieces'
import type { AddItem } from '../../utils/addChoices'
import groundSpot from '../../utils/groundSpot'
import type { LayoutPick } from '../../utils/layoutHit'
import type { SceneryEditor } from '../useSceneryEditor'
import type { VillageEditor } from '../useVillageEditor'

/** What adding needs: the editors, how near a new piece snaps, and what to call. */
export interface AddItemInput {
  track: TrackPieces
  buildings: VillageEditor
  scenery: SceneryEditor
  reach: number
  onPick: (picked: LayoutPick) => void
  onBuilding: (id: number) => void
  say: (text: string) => void
}

/**
 * Putting something new down on the snow at a spot and picking it: a piece of track, snapped to a free end in reach,
 * a building with its name ready, or a piece of scenery, unless the layout holds all it can.
 * @param input The editors, the snapping reach and what to call.
 */
export default function useAddItem({
  track,
  buildings,
  scenery,
  reach,
  onPick,
  onBuilding,
  say,
}: AddItemInput): (item: AddItem, spot: MapPoint) => void {
  return (item, spot) => {
    const at = groundSpot(spot)
    if (item.kind === 'piece') {
      const index = track.add(item.piece, at, reach)
      if (index < 0) say('The track has all the pieces it can hold.')
      else onPick({ kind: 'piece', index })
    } else if (item.kind === 'building') {
      const id = buildings.add(item.style, at)
      onPick({ kind: 'building', id })
      onBuilding(id)
    } else {
      const index = scenery.add(item.scenery, at)
      if (index < 0) say('The village has all the scenery it can hold.')
      else onPick({ kind: 'scenery', index })
    }
  }
}
