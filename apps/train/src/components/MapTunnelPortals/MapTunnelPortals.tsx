import trackPoint, { type TrackGeometry } from '../../utils/trackPoint'
import tunnelStretch from '../../utils/tunnelStretch'

function Portal({
  fraction,
  facing,
  geometry,
}: {
  fraction: number
  facing: 0 | 180
  geometry: TrackGeometry
}) {
  const point = trackPoint(fraction, geometry)
  return (
    <g
      transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${(point.angle + facing).toFixed(1)})`}
    >
      <path className="map-portal" d="M-2 -15H6V15H-2Q-6 0 -2 -15Z" />
      <path className="map-portal-hole" d="M-2 -9Q-7 0 -2 9H2V-9Z" />
    </g>
  )
}

/**
 * The tunnel's two stone portals, facing along the track where the rails go in and come out,
 * drawn over the train so it slips inside.
 */
export default function MapTunnelPortals({
  center,
  geometry,
}: {
  center: number
  geometry: TrackGeometry
}) {
  const { from, to } = tunnelStretch(center, geometry)
  return (
    <g className="map-tunnel-portals" aria-hidden>
      <Portal fraction={from} facing={0} geometry={geometry} />
      <Portal fraction={to} facing={180} geometry={geometry} />
    </g>
  )
}
