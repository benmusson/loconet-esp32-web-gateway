/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'

export interface MapPlaqueProps {
  text: string
  width: number
  scale: number
  x: number
  y: number
  current: boolean
  next: boolean
}

/**
 * A zone's nameplate: a small painted board with the name, beside its stretch of track.
 */
export default function MapPlaque({
  text,
  width,
  scale,
  x,
  y,
  current,
  next,
}: MapPlaqueProps) {
  const plate = width / scale
  return (
    <g
      className="map-plaque"
      data-current={current || undefined}
      data-next={next || undefined}
      transform={`${mapTransform({ x, y })} scale(${scale})`}
    >
      <rect
        className="map-plaque-board"
        x={-plate / 2}
        y="-7.5"
        width={plate}
        height="15"
        rx="3"
      />
      <text className="map-plaque-text" x="0" y="0.5">
        {text}
      </text>
    </g>
  )
}
