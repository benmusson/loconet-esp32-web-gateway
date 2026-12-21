/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'

export interface MapStationProps {
  x: number
  y: number
  angle: number
  nextStop: boolean
  trainHere: boolean
}

const PEOPLE = [-30, -25, 16, 21, 27]

/**
 * A station platform along the track: a long stone platform with a yellow edge by the rails, a
 * green canopy on iron posts, a lamp and a few people in coats and hats who turn up while the
 * train is on its way and board while it stands there.
 */
export default function MapStation({
  x,
  y,
  angle,
  nextStop,
  trainHere,
}: MapStationProps) {
  return (
    <g
      className="map-station"
      data-next={nextStop || undefined}
      data-boarding={trainHere || undefined}
      transform={mapTransform({ x, y }, angle)}
      aria-hidden
    >
      <rect
        className="map-station-platform"
        x="-38"
        y="-5"
        width="76"
        height="10"
        rx="1.5"
      />
      <rect
        className="map-station-edge"
        x="-38"
        y="-5"
        width="76"
        height="1.6"
      />
      <rect
        className="map-station-canopy"
        x="-16"
        y="-1.5"
        width="28"
        height="6.5"
        rx="1"
      />
      <path className="map-station-canopy-trim" d="M-16 5H12" />
      <g className="map-station-lamp" transform="translate(33 1.5)">
        <circle className="map-station-light" r="4.5" />
        <circle className="map-station-bulb" r="1.6" />
      </g>
      {PEOPLE.map((offset, index) => (
        <g key={offset} transform={`translate(${offset} 1)`}>
          <g className="map-person">
            <circle
              r="2.3"
              className={`map-person-coat map-person-${index % 3}`}
            />
            <circle r="1.1" className="map-person-hat" />
          </g>
        </g>
      ))}
    </g>
  )
}
