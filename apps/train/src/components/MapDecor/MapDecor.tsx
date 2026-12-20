import type { TrackGeometry } from '../../utils/trackPoint'

type Spot = [x: number, y: number, scale: number]

interface DecorLayout {
  cottages: Spot[]
  firs: Spot[]
}

const layouts: Record<'wide' | 'tall', DecorLayout> = {
  wide: {
    cottages: [
      [34, 104, 0.75],
      [70, 238, 0.7],
      [560, 64, 0.65],
    ],
    firs: [
      [14, 136, 0.9],
      [56, 126, 0.7],
      [22, 206, 1],
      [96, 262, 0.75],
      [44, 280, 0.85],
      [566, 268, 0.9],
      [548, 286, 0.7],
      [8, 250, 0.7],
    ],
  },
  tall: {
    cottages: [
      [24, 92, 0.65],
      [316, 444, 0.65],
      [26, 470, 0.6],
    ],
    firs: [
      [306, 96, 0.8],
      [322, 118, 0.6],
      [14, 128, 0.7],
      [302, 470, 0.75],
      [44, 486, 0.7],
      [326, 300, 0.6],
      [12, 330, 0.65],
    ],
  },
}

function Cottage() {
  return (
    <>
      <rect className="map-wall" x="-9" y="-3" width="18" height="12" />
      <path className="map-roof" d="M-11 -2 0 -13 11 -2Z" />
      <path
        className="map-roof-snow"
        d="M-11 -2 0 -13 11 -2 8.6 -2 0 -10.6 -8.6 -2Z"
      />
      <rect className="map-window" x="-6" y="0" width="3.5" height="3.5" />
      <rect className="map-window" x="2.5" y="0" width="3.5" height="3.5" />
    </>
  )
}

function Fir() {
  return (
    <>
      <path className="map-tree-leaves" d="M0 -15 8 -4H4L10 5H-10L-4 -4H-8Z" />
      <path className="map-tree-snow" d="M0 -15 4 -9.5H-4Z" />
      <rect className="map-tree-trunk" x="-1.5" y="5" width="3" height="4" />
    </>
  )
}

/**
 * Scenery that makes the village feel full: extra cottages and firs of different sizes in the
 * open snow. Dimmer than the zone buildings so they stay in front.
 */
export default function MapDecor({ geometry }: { geometry: TrackGeometry }) {
  const layout = layouts[geometry.vertical ? 'tall' : 'wide']
  return (
    <g className="map-decor" aria-hidden>
      {layout.cottages.map(([x, y, scale]) => (
        <g
          key={`cottage-${x}-${y}`}
          className="map-decor-cottage"
          transform={`translate(${x} ${y}) scale(${scale})`}
        >
          <Cottage />
        </g>
      ))}
      {layout.firs.map(([x, y, scale]) => (
        <g
          key={`fir-${x}-${y}`}
          className="map-tree"
          transform={`translate(${x} ${y}) scale(${scale})`}
        >
          <Fir />
        </g>
      ))}
    </g>
  )
}
