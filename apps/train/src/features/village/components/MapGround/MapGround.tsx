/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  FOREGROUND_TREES,
  LANE,
  MOUNTAINS,
  POND,
} from '../../utils/sceneryPlan'
import MapBrushTree from '../MapBrushTree'
import MapMountain from '../MapMountain'
import '../MapVillage/mapScenery.css'

/**
 * What lies flat on the snow or stands apart from the village: the rocks at each end, trees in
 * the snow in front, the lane along the front and the skating pond at the front left.
 */
export default function MapGround() {
  const lane = LANE.map(
    ({ x, y }, index) =>
      `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  ).join(' ')
  const { x, y, width: pondWidth, height: pondHeight } = POND
  return (
    <g className="map-ground" aria-hidden>
      {MOUNTAINS.map((mountain) => (
        <MapMountain
          key={mountain.x}
          x={mountain.x}
          y={mountain.y}
          scale={mountain.scale}
          flip={mountain.flip}
        />
      ))}
      {FOREGROUND_TREES.map(([treeX, treeY, scale], index) => (
        <g
          key={treeX}
          transform={`translate(${treeX} ${treeY}) scale(${scale})`}
        >
          <MapBrushTree tint={index} />
        </g>
      ))}
      <path className="map-lane-bed" d={lane} />
      <path className="map-lane-stones" d={lane} />
      <g transform={`translate(${x} ${y})`}>
        <ellipse
          className="map-pond-bank"
          rx={pondWidth / 2 + 5}
          ry={pondHeight / 2 + 4}
        />
        <ellipse className="map-pond" rx={pondWidth / 2} ry={pondHeight / 2} />
        <path
          className="map-pond-shine"
          d={`M${-pondWidth * 0.28} ${-pondHeight * 0.12}q${pondWidth * 0.18} ${-pondHeight * 0.16} ${pondWidth * 0.36} ${-pondHeight * 0.1}`}
        />
      </g>
    </g>
  )
}
