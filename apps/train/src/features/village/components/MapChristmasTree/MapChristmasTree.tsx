/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TREE_LIGHTS } from '../../utils/sceneryPlan'

/**
 * The village Christmas tree standing on its base, with a gold star and baubles; its lights
 * twinkle over the map.
 */
export default function MapChristmasTree() {
  return (
    <g className="map-big-tree">
      <ellipse className="map-shadow" cx="0" cy="0" rx="20" ry="4" />
      <rect className="map-tree-trunk" x="-2.5" y="-5" width="5" height="5" />
      <path
        className="map-tree-leaves"
        d="M0 -53 13 -35H7L17 -19H10L21 -5H-21L-10 -19H-17L-7 -35H-13Z"
      />
      <path className="map-tree-snow" d="M0 -53 5 -46H-5Z" />
      <path
        className="map-star"
        d="M0 -59l1.6 3.4 3.6.4-2.7 2.4.8 3.6L0 -51l-3.3 1.8.8-3.6-2.7-2.4 3.6-.4Z"
      />
      {TREE_LIGHTS.map(([x, y], index) => (
        <circle
          key={`${x}-${y}`}
          className={`map-bauble map-bauble-${index % 4}`}
          cx={x}
          cy={y}
          r="1.6"
        />
      ))}
    </g>
  )
}
