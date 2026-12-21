/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface MapArrivalProps {
  x: number
  y: number
  active: boolean
}

/**
 * The arrival moment at a station: a little lantern sign saying "All aboard" across the track
 * from the platform, over everything else on the map, shown while the train waits there and
 * fading as it leaves.
 */
export default function MapArrival({ x, y, active }: MapArrivalProps) {
  return (
    <div className="map-label" style={{ left: x, top: y }}>
      <svg
        className="map-arrival"
        data-active={active || undefined}
        viewBox="-34 -24 68 48"
        aria-hidden
      >
        <g className="map-arrival-lift">
          <circle className="map-arrival-glow" r="22" fill="url(#map-glow)" />
          <rect
            className="map-arrival-sign"
            x="-31"
            y="-10"
            width="62"
            height="20"
            rx="4"
          />
          <circle className="map-arrival-lamp" cx="-29" cy="0" r="3" />
          <text className="map-arrival-text" x="5" y="0.5">
            All aboard
          </text>
        </g>
      </svg>
    </div>
  )
}
