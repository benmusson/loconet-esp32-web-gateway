/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'
import plaqueWidth from '../../utils/plaqueWidth'

export interface MapPlaqueProps {
  name: string
  x: number
  y: number
  hanging: boolean
  current: boolean
  next: boolean
  station: boolean
}

/**
 * A zone's nameplate: a small painted board with the name, hung from its building. Stations get
 * a larger navy board with gold lettering.
 */
export default function MapPlaque({
  name,
  x,
  y,
  hanging,
  current,
  next,
  station,
}: MapPlaqueProps) {
  const { text, width } = plaqueWidth(name, station ? 1.15 : 1)
  return (
    <g
      className="map-plaque"
      data-current={current || undefined}
      data-next={next || undefined}
      data-station={station || undefined}
      transform={mapTransform({ x, y })}
    >
      {hanging && (
        <path
          className="map-plaque-chains"
          d={`M${-width / 2 + 6} -7V-12M${width / 2 - 6} -7V-12`}
        />
      )}
      <rect
        className="map-plaque-board"
        x={-width / 2}
        y="-7.5"
        width={width}
        height="15"
        rx="3"
      />
      <text className="map-plaque-text" x="0" y="0.5">
        {text}
      </text>
    </g>
  )
}
