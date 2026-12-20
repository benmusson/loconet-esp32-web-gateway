import { useRef } from 'react'

import type { TrackGeometry } from '../../utils/trackPoint'

const LETTER_WIDTH = 8.4

/**
 * A ribbon across the sky for a moment in the show: "All aboard" as it starts, goodnight once it
 * has parked, with a few sleepy z's.
 */
export default function MapBanner({
  geometry,
  text,
  sleepy = false,
}: {
  geometry: TrackGeometry
  text: string | null
  sleepy?: boolean
}) {
  const last = useRef(text ?? '')
  if (text) last.current = text
  const shownText = last.current
  const natural = Math.round((shownText.length * LETTER_WIDTH) / 2 + 18)
  const roomy = Math.round(geometry.width / 2 - (sleepy ? 44 : 20))
  const half = Math.min(natural, roomy)
  const squeezed = natural > roomy
  const y = geometry.vertical ? 28 : 26
  return (
    <g
      className="map-banner"
      data-shown={text ? true : undefined}
      data-sleepy={sleepy || undefined}
      transform={`translate(${geometry.centerX} ${y})`}
      aria-hidden
    >
      <path
        className="map-banner-tails"
        d={`M${-half + 2} -6H${-half - 10}L${-half - 4} 2 ${-half - 10} 10H${-half + 2}ZM${half - 2} -6H${half + 10}L${half + 4} 2 ${half + 10} 10H${half - 2}Z`}
      />
      <rect
        className="map-banner-ribbon"
        x={-half}
        y="-12"
        width={half * 2}
        height="24"
        rx="3"
      />
      <text
        className="map-banner-text"
        x="0"
        y="1"
        textLength={squeezed ? half * 2 - 24 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {shownText}
      </text>
      {sleepy && (
        <g className="map-banner-zzz" transform={`translate(${half + 14} -8)`}>
          <text x="0" y="0">
            z
          </text>
          <text x="8" y="-8">
            z
          </text>
          <text x="16" y="-16">
            z
          </text>
        </g>
      )}
    </g>
  )
}
