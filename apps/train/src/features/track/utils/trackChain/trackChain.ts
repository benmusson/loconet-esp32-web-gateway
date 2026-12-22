/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPieceKind } from '@loconet-web-gateway/api'

import type { TrackPose } from '../trackPose'

/**
 * One piece of a run of track laid from where the piece before it ended: a straight, a curve, or a flex piece to a
 * pose of its own with its handles. Each kind reads only its own fields.
 */
export interface ChainSegment {
  kind: TrackPieceKind
  length: number
  radius: number
  turn: number
  x: number
  y: number
  heading: number
  start_handle: number
  end_handle: number
}

/** A run of track laid piece after piece from a start, as a drawn loop is fitted and as tracks were saved before. */
export interface TrackChain {
  start: TrackPose
  segments: ChainSegment[]
}
