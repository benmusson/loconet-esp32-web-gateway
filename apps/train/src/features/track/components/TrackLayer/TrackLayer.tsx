/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  TRACK_FRACTION,
  type TrackPiece,
  type TrackZone,
} from '@loconet-web-gateway/api'

import loopPath from '../../../village/utils/loopPath'
import trackPoint, {
  type TrackGeometry,
} from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import { FLEX_NODES, flexNodePoint } from '../../utils/flexNodes'
import type { PieceEnd } from '../../utils/pieceEnds'
import piecePath from '../../utils/piecePath'
import { pointAlong } from '../../utils/trackPose'
import turnHandle from '../../utils/turnHandle'
import './trackLayer.css'

/** Where the train started and which way it went round, as the user is confirming it. */
export interface TrackStartMark {
  fraction: number
  reverse: boolean
}

export interface TrackLayerProps {
  geometry: TrackGeometry
  picked: TrackPiece | null
  extras: readonly TrackPiece[]
  free: readonly PieceEnd[]
  gap: readonly MapPoint[] | null
  zones: readonly TrackZone[]
  stroke: readonly MapPoint[] | null
  picking: boolean
  start: TrackStartMark | null
  scale: number
}

const NODE_PX = 6
const FREE_PX = 5
const TURN_PX = 9
const TICK_PX = 9
const ARROW_PX = 16

const points = (line: readonly MapPoint[]) =>
  line.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

function Boundary({
  point,
  size,
}: {
  point: { x: number; y: number; angle: number }
  size: number
}) {
  const across = point.angle + 90
  const a = pointAlong(point, across, size)
  const b = pointAlong(point, across, -size)
  return <line className="track-boundary" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
}

function Arrow({
  mark,
  geometry,
  size,
}: {
  mark: TrackStartMark
  geometry: TrackGeometry
  size: number
}) {
  const at = trackPoint(mark.fraction, geometry)
  const heading = at.angle + (mark.reverse ? 180 : 0)
  const tip = pointAlong(at, heading, size * 1.6)
  const left = pointAlong(tip, heading + 150, size)
  const right = pointAlong(tip, heading - 150, size)
  return (
    <>
      <circle className="track-start" cx={at.x} cy={at.y} r={size * 0.45} />
      <polygon className="track-arrow" points={points([tip, left, right])} />
    </>
  )
}

function Handles({ piece, scale }: { piece: TrackPiece; scale: number }) {
  const { middle, handle } = turnHandle(piece)
  const nodes =
    piece.kind === 'flex'
      ? FLEX_NODES.map((node) => ({ node, at: flexNodePoint(piece, node) }))
      : []
  const [start, out, back, end] = nodes.map(({ at }) => at)
  return (
    <g className="track-handles">
      <line
        className="track-handle-line"
        x1={middle.x}
        y1={middle.y}
        x2={handle.x}
        y2={handle.y}
      />
      <circle
        className="track-turn"
        cx={handle.x}
        cy={handle.y}
        r={TURN_PX / scale}
      />
      {start && end && (
        <>
          <polyline
            className="track-handle-line"
            points={points([start, out])}
          />
          <polyline
            className="track-handle-line"
            points={points([back, end])}
          />
        </>
      )}
      {nodes.map(({ node, at }) => (
        <circle
          key={node}
          className="track-node"
          data-end={node === 'start' || node === 'end' || undefined}
          cx={at.x}
          cy={at.y}
          r={NODE_PX / scale}
        />
      ))}
    </g>
  )
}

/**
 * What the editor draws over the track: pieces left out of the loop washed out, the picked piece lit with its
 * handles, every end joined to nothing as a red dot, the gap the loop closes over as a dashed red line, where each
 * zone begins, the line being drawn, and while picking where the train started, the loop to tap with the way it went.
 */
export default function TrackLayer({
  geometry,
  picked,
  extras,
  free,
  gap,
  zones,
  stroke,
  picking,
  start,
  scale,
}: TrackLayerProps) {
  return (
    <g className="track-layer">
      {picking && <path className="track-pick" d={loopPath(geometry)} />}
      {extras.map((piece) => (
        <polyline
          key={`${piece.x}-${piece.y}-${piece.heading}-${piece.kind}`}
          className="track-extra"
          points={points(piecePath(piece).points)}
        />
      ))}
      {zones.map((zone) => (
        <Boundary
          key={zone.sensor}
          point={trackPoint(zone.start / TRACK_FRACTION, geometry)}
          size={TICK_PX / scale}
        />
      ))}
      {gap && <polyline className="track-gap" points={points(gap)} />}
      {picked && !stroke && !picking && (
        <polyline
          className="track-piece"
          points={points(piecePath(picked).points)}
        />
      )}
      {free.map((end) => (
        <circle
          key={`${end.piece}-${end.side}`}
          className="track-free"
          cx={end.x}
          cy={end.y}
          r={FREE_PX / scale}
        />
      ))}
      {picked && !stroke && !picking && (
        <Handles piece={picked} scale={scale} />
      )}
      {start && (
        <Arrow mark={start} geometry={geometry} size={ARROW_PX / scale} />
      )}
      {stroke && <polyline className="track-stroke" points={points(stroke)} />}
    </g>
  )
}
