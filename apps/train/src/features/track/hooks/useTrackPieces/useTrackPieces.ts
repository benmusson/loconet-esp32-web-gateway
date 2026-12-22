/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  TRACK_PIECE_LIMIT,
  type TrackPiece,
  type TrackPieceKind,
  type TrackZone,
} from '@loconet-web-gateway/api'

import replaceAt from '../../../../utils/replaceAt'
import type { LayoutHistory } from '../../../village/hooks/useLayoutHistory'
import type { MapPoint } from '../../../village/utils/villagePlan'
import { mirrorCurve } from '../../utils/flipPiece'
import newPiece from '../../utils/newPiece'
import reverseLoop from '../../utils/reverseLoop'
import snapPiece from '../../utils/snapPiece'
import turnPiece from '../../utils/turnPiece'

/** The track's pieces being edited, with what changes them. */
export interface TrackPieces {
  pieces: TrackPiece[]
  full: boolean
  add: (kind: TrackPieceKind, at: MapPoint, reach: number) => number
  update: (index: number, piece: TrackPiece) => void
  turn: (index: number, degrees: number) => void
  flip: (index: number) => void
  remove: (index: number) => void
  replace: (pieces: TrackPiece[]) => void
  learn: (zones: TrackZone[], reverse: boolean) => void
}

const NO_PIECES: TrackPiece[] = []

/**
 * The track's pieces to edit on the map, each change going into the layout's history. A new piece goes down where it
 * is put, snapping to a free end in reach; nothing is refused for leaving the loop open.
 * @param history The layout being edited.
 */
export default function useTrackPieces(history: LayoutHistory): TrackPieces {
  const track = history.value?.track
  const pieces = track?.pieces ?? NO_PIECES
  const full = pieces.length >= TRACK_PIECE_LIMIT
  const save = (next: TrackPiece[], zones = track?.zones ?? []) => {
    if (history.value) {
      history.change({ ...history.value, track: { pieces: next, zones } })
    }
  }
  return {
    pieces,
    full,
    add: (kind, at, reach) => {
      if (full) return -1
      const { piece } = snapPiece(pieces, -1, newPiece(kind, at), reach)
      save([...pieces, piece])
      return pieces.length
    },
    update: (index, piece) => save(replaceAt(pieces, index, piece)),
    turn: (index, degrees) =>
      save(replaceAt(pieces, index, turnPiece(pieces[index], degrees))),
    flip: (index) => save(replaceAt(pieces, index, mirrorCurve(pieces[index]))),
    remove: (index) => save(pieces.filter((_, at) => at !== index)),
    replace: (next) => save(next),
    learn: (zones, reverse) =>
      save(reverse ? reverseLoop(pieces) : pieces, zones),
  }
}
