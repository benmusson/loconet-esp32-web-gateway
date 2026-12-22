/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackZone, VillageTrack } from '@loconet-web-gateway/api'
import { useMemo, useState } from 'react'

import type { VillageDraft } from '../../../village/hooks/useVillageDraft'
import type { TrackGeometry } from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import editPiece, { type PieceChange } from '../../utils/editPiece'
import isPieceLoop from '../../utils/isPieceLoop'
import jointsTrack from '../../utils/jointsTrack'
import moveHandle from '../../utils/moveHandle'
import moveJoint from '../../utils/moveJoint'
import nearestFraction from '../../utils/nearestFraction'
import nudgeStart from '../../utils/nudgeStart'
import reversePieces from '../../utils/reversePieces'
import type { TrackHit } from '../../utils/trackHit'
import trackJoints, { type TrackJoint } from '../../utils/trackJoints'

/** The loop being edited on the map, with what changes it. */
export interface TrackEditor {
  track: VillageTrack | null
  joints: TrackJoint[]
  move: (
    hit: TrackHit,
    spot: MapPoint,
    last: boolean,
    geometry: TrackGeometry
  ) => void
  change: (joints: readonly TrackJoint[]) => void
  replace: (track: VillageTrack) => void
  changePiece: (index: number, change: PieceChange) => boolean
  learn: (
    joints: readonly TrackJoint[],
    zones: TrackZone[],
    reverse: boolean
  ) => void
}

const NO_JOINTS: TrackJoint[] = []

/**
 * The loop to edit on the map, saved with the village as it changes. A loop of flex track is edited by its joints; a
 * loop of pieces piece by piece, closing again after each change. A joint, handle or zone start being dragged moves
 * on the map as the finger goes and saves when it is let go.
 * @param draft The village layout being edited.
 */
export default function useTrackEditor(draft: VillageDraft): TrackEditor {
  const [moving, setMoving] = useState<VillageTrack | null>(null)
  const saved = draft.value?.track ?? null
  const track = moving ?? saved
  const joints = useMemo(
    () => (track && !isPieceLoop(track) ? trackJoints(track) : NO_JOINTS),
    [track]
  )
  const save = (next: VillageTrack) => {
    setMoving(null)
    if (draft.value) draft.onChange({ ...draft.value, track: next })
  }
  const moved = (
    hit: TrackHit,
    spot: MapPoint,
    geometry: TrackGeometry
  ): VillageTrack | null => {
    if (!track) return null
    if (hit.kind === 'boundary') {
      const { fraction } = nearestFraction(geometry, spot)
      return { ...track, zones: nudgeStart(track.zones, hit.index, fraction) }
    }
    const next =
      hit.kind === 'joint'
        ? moveJoint(joints, hit.index, spot)
        : moveHandle(joints, hit.index, hit.side, spot)
    return jointsTrack(next, track.zones)
  }

  return {
    track,
    joints,
    move: (hit, spot, last, geometry) => {
      const next = moved(hit, spot, geometry)
      if (!next) return
      if (last) save(next)
      else setMoving(next)
    },
    change: (next) => {
      if (track) save(jointsTrack(next, track.zones))
    },
    replace: (next) => save({ ...next, zones: track?.zones ?? [] }),
    changePiece: (index, change) => {
      const next = track && editPiece(track, index, change)
      if (next) save(next)
      return Boolean(next)
    },
    learn: (next, zones, reverse) => {
      if (!track) return
      if (!isPieceLoop(track)) return save(jointsTrack(next, zones))
      save({ ...(reverse ? reversePieces(track) : track), zones })
    },
  }
}
