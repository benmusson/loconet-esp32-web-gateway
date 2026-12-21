/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A gas lamp standing on its base, with a warm pool of light on the snow around it.
 */
export default function MapGasLamp() {
  return (
    <g className="map-lamp">
      <ellipse
        className="map-lamp-pool"
        cx="0"
        cy="0"
        rx="20"
        ry="8"
        fill="url(#map-glow)"
      />
      <path className="map-lamp-post" d="M0 0V-13" />
      <circle className="map-lamp-glow" cx="0" cy="-14" r="5.5" />
      <rect
        className="map-lamp-head"
        x="-1.6"
        y="-16.4"
        width="3.2"
        height="3.6"
        rx="0.5"
      />
    </g>
  )
}
