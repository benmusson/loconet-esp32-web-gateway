/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A horse-drawn carriage standing on its wheels: a dark horse, the coachman in his top hat up
 * front, a lantern and a lit window.
 */
export default function MapCarriage({ tint }: { tint: number }) {
  return (
    <g className={`map-carriage-sprite map-coach-${tint % 2}`}>
      <ellipse className="map-shadow" cx="0" cy="0" rx="18" ry="2.4" />
      <path
        className="map-horse-legs"
        d="M-14 -6V0M-11.5 -6V0M-7 -6V0M-4.5 -6V0"
      />
      <ellipse className="map-horse" cx="-9.5" cy="-8" rx="6.5" ry="3.4" />
      <path
        className="map-horse"
        d="M-14.5 -9.5-17 -14.5-15.5 -16-12.5 -10.5Z"
      />
      <path
        className="map-horse"
        d="M-17 -14.5-19.4 -12.6-18.5 -11.4-16 -12.4Z"
      />
      <path className="map-shaft" d="M-5 -8H3" />
      <rect className="map-coach" x="2" y="-16" width="15" height="11" rx="2" />
      <path className="map-coach-roof" d="M1.4 -16.4H17.6" />
      <rect
        className="map-window map-window-bright"
        x="9"
        y="-14"
        width="5.5"
        height="4.5"
        rx="0.6"
      />
      <circle className="map-wheel-ring" cx="5.5" cy="-3.4" r="3.4" />
      <circle className="map-wheel-ring" cx="14" cy="-3.4" r="3.4" />
      <circle className="map-face" cx="4.6" cy="-19.4" r="1.6" />
      <path className="map-tophat" d="M2.6 -20.8h4M3.4 -20.8V-24h2.4v3.2" />
      <circle className="map-coach-lamp" cx="18.4" cy="-12" r="1.4" />
    </g>
  )
}
