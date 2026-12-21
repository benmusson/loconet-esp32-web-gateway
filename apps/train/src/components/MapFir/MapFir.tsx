/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface MapFirProps {
  x: number
  y: number
  scale: number
}

/**
 * A snowy fir tree on the map, standing on its trunk at a point and drawn at a scale.
 */
export default function MapFir({ x, y, scale }: MapFirProps) {
  return (
    <g className="map-tree" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="map-tree-leaves" d="M0 -15 8 -4H4L10 5H-10L-4 -4H-8Z" />
      <path className="map-tree-snow" d="M0 -15 4 -9.5H-4Z" />
      <rect className="map-tree-trunk" x="-1.5" y="5" width="3" height="4" />
    </g>
  )
}
