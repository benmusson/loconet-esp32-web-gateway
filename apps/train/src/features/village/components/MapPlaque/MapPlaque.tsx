/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface MapPlaqueProps {
  text: string
  width: number
  scale: number
  current: boolean
  next: boolean
}

/**
 * A zone's nameplate: a small painted board with the name, filling its box.
 */
export default function MapPlaque({
  text,
  width,
  scale,
  current,
  next,
}: MapPlaqueProps) {
  const plate = width / scale
  return (
    <svg
      className="map-plaque"
      data-current={current || undefined}
      data-next={next || undefined}
      viewBox={`${-plate / 2 - 1} -8.5 ${plate + 2} 17`}
      aria-hidden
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
    </svg>
  )
}
