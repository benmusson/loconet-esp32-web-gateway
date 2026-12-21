/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'
import './mapStationSign.css'

export interface MapStationSignProps {
  text: string
  width: number
  scale: number
  x: number
  y: number
  current: boolean
  next: boolean
}

/**
 * A station's running-in board: a long navy board in a gold frame on two posts with ball
 * finials, the name in gold. It turns holly red while the train is there.
 */
export default function MapStationSign({
  text,
  width,
  scale,
  x,
  y,
  current,
  next,
}: MapStationSignProps) {
  const half = width / scale / 2
  return (
    <g
      className="map-station-sign"
      data-current={current || undefined}
      data-next={next || undefined}
      transform={`${mapTransform({ x, y })} scale(${scale})`}
    >
      <path
        className="map-sign-posts"
        d={`M${-half + 7} 4V15M${half - 7} 4V15`}
      />
      <circle className="map-sign-finial" cx={-half + 7} cy="-15.5" r="1.6" />
      <circle className="map-sign-finial" cx={half - 7} cy="-15.5" r="1.6" />
      <path
        className="map-sign-posts"
        d={`M${-half + 7} -14V-11M${half - 7} -14V-11`}
      />
      <rect
        className="map-sign-board"
        x={-half}
        y="-11"
        width={half * 2}
        height="17"
        rx="2"
      />
      <rect
        className="map-sign-inner"
        x={-half + 2.2}
        y="-8.8"
        width={half * 2 - 4.4}
        height="12.6"
        rx="1"
      />
      <path className="map-sign-snow" d={`M${-half + 1} -11.2H${half - 1}`} />
      <text className="map-sign-text" x="0" y="-2.3">
        {text}
      </text>
    </g>
  )
}
