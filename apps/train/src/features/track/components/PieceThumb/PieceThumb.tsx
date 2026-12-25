/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPieceKind } from '@loconet-web-gateway/api'

import newPiece from '../../utils/newPiece'
import piecePath from '../../utils/piecePath'
import './pieceThumb.css'

const SIDE = 80

/** A small picture of a new piece of track of one kind, as it goes down on the map. */
export default function PieceThumb({ kind }: { kind: TrackPieceKind }) {
  const { points } = piecePath(newPiece(kind, { x: SIDE / 2, y: SIDE / 2 }))
  const line = points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
  return (
    <span className="piece-thumb" aria-hidden>
      <svg aria-hidden viewBox={`0 0 ${SIDE} ${SIDE}`}>
        <polyline className="piece-thumb-bed" points={line.join(' ')} />
        <polyline className="piece-thumb-rails" points={line.join(' ')} />
      </svg>
    </span>
  )
}
