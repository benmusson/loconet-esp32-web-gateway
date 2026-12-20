import type { TrackGeometry } from '../../utils/trackPoint'

/**
 * A ribbon across the sky when the show starts, saying "All aboard".
 */
export default function MapBanner({
  geometry,
  shown,
}: {
  geometry: TrackGeometry
  shown: boolean
}) {
  const y = geometry.vertical ? 28 : 26
  return (
    <g
      className="map-banner"
      data-shown={shown || undefined}
      transform={`translate(${geometry.centerX} ${y})`}
      aria-hidden
    >
      <path
        className="map-banner-tails"
        d="M-84 -6H-96L-90 2 -96 10H-84ZM84 -6H96L90 2 96 10H84Z"
      />
      <rect
        className="map-banner-ribbon"
        x="-86"
        y="-12"
        width="172"
        height="24"
        rx="3"
      />
      <text className="map-banner-text" x="0" y="1">
        All aboard
      </text>
    </g>
  )
}
