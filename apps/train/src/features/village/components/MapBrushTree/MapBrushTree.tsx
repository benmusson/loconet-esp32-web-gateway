/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A bottle-brush tree standing on its base, frosted at the tips, in one of a few greens.
 */
export default function MapBrushTree({ tint }: { tint: number }) {
  return (
    <g className={`map-brush map-brush-${tint % 3}`}>
      <rect className="map-tree-trunk" x="-1" y="-3" width="2" height="3" />
      <path
        className="map-brush-leaves"
        d="M0 -25 3 -19H1.6L4.6 -12.5H2.6L5.6 -4H-5.6L-2.6 -12.5H-4.6L-1.6 -19H-3Z"
      />
      <path
        className="map-brush-frost"
        d="M0 -25 2 -21H-2ZM-1.6 -19H1.6M-4.6 -12.5H-1M1.2 -12.5H4.6M-5.6 -4H-2M2 -4H5.6"
      />
    </g>
  )
}
