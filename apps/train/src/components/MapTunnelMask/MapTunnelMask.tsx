import stretchPath from '../../utils/stretchPath'
import type { TrackGeometry } from '../../utils/trackPoint'
import tunnelStretch from '../../utils/tunnelStretch'

export const TUNNEL_MASK_ID = 'map-tunnel-mask'

/**
 * A mask that hides whatever passes through a tunnel, so the train goes in one end and comes out
 * the other.
 */
export default function MapTunnelMask({
  centers,
  geometry,
}: {
  centers: number[]
  geometry: TrackGeometry
}) {
  return (
    <defs>
      <mask
        id={TUNNEL_MASK_ID}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width={geometry.width}
        height={geometry.height}
      >
        <rect width={geometry.width} height={geometry.height} fill="white" />
        {centers.map((center) => {
          const { from, to } = tunnelStretch(center, geometry)
          return (
            <path
              key={center}
              d={stretchPath(from, to, geometry)}
              fill="none"
              stroke="black"
              strokeWidth="44"
            />
          )
        })}
      </mask>
    </defs>
  )
}
