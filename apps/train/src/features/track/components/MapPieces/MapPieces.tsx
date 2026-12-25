/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import piecePath from '../../utils/piecePath'

export interface MapPiecesProps {
  pieces: readonly TrackPiece[]
}

const LAYERS = ['bed', 'sleepers', 'rails', 'gap'] as const

function line(piece: TrackPiece): string {
  const [first, ...rest] = piecePath(piece).points
  return `M${first.x.toFixed(1)} ${first.y.toFixed(1)}${rest
    .map(({ x, y }) => `L${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('')}`
}

/**
 * Every piece of track where it lies, joined or not, drawn like the map's own track: a gravel bed, sleepers and two
 * rails, each layer under the next across all the pieces so joins don't show.
 */
export default function MapPieces({ pieces }: MapPiecesProps) {
  const lines = pieces.map(line)
  return (
    <g className="map-track" aria-hidden>
      {LAYERS.map((layer) => (
        <g key={layer}>
          {lines.map((d) => (
            <path key={d} className={`map-track-${layer}`} d={d} />
          ))}
        </g>
      ))}
    </g>
  )
}
