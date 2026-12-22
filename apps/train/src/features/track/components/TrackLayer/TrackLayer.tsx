/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrackZone } from '@loconet-web-gateway/api'

import loopPath from '../../../village/utils/loopPath'
import trackPoint, {
  type TrackGeometry,
} from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import { handlePoint } from '../../utils/moveHandle'
import type { TrackJoint } from '../../utils/trackJoints'
import { pointAlong } from '../../utils/trackPose'
import './trackLayer.css'

/** Where the train started and which way it went round, as the user is confirming it. */
export interface TrackStartMark {
  fraction: number
  reverse: boolean
}

/** The piece picked on a loop of pieces, and how many times a change to it has been refused. */
export interface PickedPiece {
  points: readonly MapPoint[]
  refused: number
}

/** A track being built: what is laid so far, faint previews of the pieces that could go next, and refusals. */
export interface BuildingTrack {
  laid: readonly MapPoint[]
  ghosts: readonly { piece: string; points: readonly MapPoint[] }[]
  refused: number
}

export interface TrackLayerProps {
  build: BuildingTrack | null
  geometry: TrackGeometry
  joints: readonly TrackJoint[]
  piece: PickedPiece | null
  selected: number | null
  zones: readonly TrackZone[]
  stroke: readonly MapPoint[] | null
  picking: boolean
  start: TrackStartMark | null
  scale: number
}

const JOINT_PX = 4
const PICKED_PX = 8
const HANDLE_PX = 6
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

/**
 * What the track tab draws over the map: the line being drawn, the loop to tap while picking where the train started
 * with the way it went, where each zone begins, the piece picked on a loop of pieces, shaking when a change to it is
 * refused, and the joints as small dots with the picked one larger and its handles. A finger takes hold of them from
 * further away than they are drawn.
 */
export default function TrackLayer({
  geometry,
  build,
  joints,
  piece,
  selected,
  zones,
  stroke,
  picking,
  start,
  scale,
}: TrackLayerProps) {
  const picked = selected === null ? null : joints[selected]
  return (
    <g className="track-layer">
      {picking && <path className="track-pick" d={loopPath(geometry)} />}
      {zones.map((zone) => (
        <Boundary
          key={zone.sensor}
          point={trackPoint(zone.start / TRACK_FRACTION, geometry)}
          size={TICK_PX / scale}
        />
      ))}
      {piece && !stroke && !picking && (
        <polyline
          key={piece.refused}
          className="track-piece"
          data-refused={piece.refused > 0 || undefined}
          points={points(piece.points)}
        />
      )}
      {build && (
        <g
          key={build.refused}
          data-refused={build.refused > 0 || undefined}
          className="track-build"
        >
          <polyline className="track-built" points={points(build.laid)} />
          {build.ghosts.map((ghost) => (
            <polyline
              key={ghost.piece}
              className="track-ghost"
              points={points(ghost.points)}
            />
          ))}
          <circle
            className="track-start"
            cx={build.laid[0]?.x}
            cy={build.laid[0]?.y}
            r={JOINT_PX / scale}
          />
        </g>
      )}
      {start && (
        <Arrow mark={start} geometry={geometry} size={ARROW_PX / scale} />
      )}
      {stroke && <polyline className="track-stroke" points={points(stroke)} />}
      {!stroke &&
        !picking &&
        joints.map((joint, index) => (
          <circle
            key={`${joint.x}-${joint.y}`}
            className="track-joint"
            data-selected={index === selected || undefined}
            cx={joint.x}
            cy={joint.y}
            r={(index === selected ? PICKED_PX : JOINT_PX) / scale}
          />
        ))}
      {picked &&
        !stroke &&
        !picking &&
        (['before', 'after'] as const).map((side) => {
          const handle = handlePoint(picked, side)
          return (
            <g key={side}>
              <line
                className="track-handle-line"
                x1={picked.x}
                y1={picked.y}
                x2={handle.x}
                y2={handle.y}
              />
              <circle
                className="track-handle"
                cx={handle.x}
                cy={handle.y}
                r={HANDLE_PX / scale}
              />
            </g>
          )
        })}
    </g>
  )
}
