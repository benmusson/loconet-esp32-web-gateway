/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'
import piecePath from '../piecePath'
import { wholePose } from '../placedPiece'

/**
 * A curve turned the other way from the same start, left for right; other pieces stay as they are.
 * @param piece The piece.
 */
export function mirrorCurve(piece: TrackPiece): TrackPiece {
  return piece.kind === 'curve' ? { ...piece, turn: -piece.turn } : piece
}

/**
 * The same piece of track running the other way: it starts where it ended, a curve turning the other way.
 * @param piece The piece.
 */
export default function flipPiece(piece: TrackPiece): TrackPiece {
  const { start, end } = piecePath(piece)
  const from = wholePose({ ...end, heading: end.heading + 180 })
  if (piece.kind !== 'flex') {
    return { ...piece, ...from, turn: -piece.turn }
  }
  const to = wholePose({ ...start, heading: start.heading + 180 })
  return {
    ...piece,
    ...from,
    end_x: to.x,
    end_y: to.y,
    end_heading: to.heading,
    start_handle: piece.end_handle,
    end_handle: piece.start_handle,
  }
}
