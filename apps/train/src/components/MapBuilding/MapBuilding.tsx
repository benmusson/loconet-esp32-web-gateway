import type { ReactNode } from 'react'

import type { BuildingKind } from '../../utils/buildingFor'

function Smoke() {
  return (
    <g className="map-chimney-smoke">
      <circle className="map-chimney-puff" r="2" />
      <circle className="map-chimney-puff map-chimney-puff-late" r="2" />
    </g>
  )
}

function Window({
  x,
  y,
  w = 3.5,
  h = 4,
}: {
  x: number
  y: number
  w?: number
  h?: number
}) {
  return (
    <rect className="map-window" x={x} y={y} width={w} height={h} rx="0.6" />
  )
}

const drawings: Record<Exclude<BuildingKind, 'bridge'>, () => ReactNode> = {
  cottage: () => (
    <>
      <rect className="map-chimney" x="4" y="-17" width="3.5" height="7" />
      <g transform="translate(5.7 -18)">
        <Smoke />
      </g>
      <rect className="map-wall" x="-10" y="-4" width="20" height="15" />
      <path className="map-roof" d="M-12.5 -3 0 -16 12.5 -3Z" />
      <path
        className="map-roof-snow"
        d="M-12.5 -3 0 -16 12.5 -3 10 -3 0 -13.2 -10 -3Z"
      />
      <Window x={-7.5} y={0} />
      <Window x={4} y={0} />
      <rect className="map-door" x="-2" y="3" width="4" height="8" rx="2" />
    </>
  ),
  shop: () => (
    <>
      <rect className="map-wall" x="-12" y="-9" width="24" height="20" />
      <path
        className="map-timber"
        d="M-12 -2H12M-12 -9 -4 -2M12 -9 4 -2M0 -9V-2"
      />
      <path className="map-roof" d="M-14 -8 -6 -20H6L14 -8Z" />
      <path
        className="map-roof-snow"
        d="M-14 -8 -6 -20H6L14 -8H11L5 -17.5H-5L-11 -8Z"
      />
      <rect
        className="map-window map-window-bright"
        x="-10"
        y="1"
        width="12"
        height="7"
        rx="1"
      />
      <rect className="map-door" x="5" y="1" width="5" height="10" rx="1" />
      <rect className="map-sign" x="-8" y="-1" width="8" height="2.4" />
    </>
  ),
  inn: () => (
    <>
      <rect className="map-chimney" x="-9" y="-18" width="3.5" height="8" />
      <g transform="translate(-7.3 -19)">
        <Smoke />
      </g>
      <rect
        className="map-wall map-wall-brick"
        x="-13"
        y="-7"
        width="26"
        height="18"
      />
      <path className="map-roof" d="M-15 -6 -9 -16H9L15 -6Z" />
      <path
        className="map-roof-snow"
        d="M-15 -6 -9 -16H9L15 -6H12L7.5 -13.5H-7.5L-12 -6Z"
      />
      <Window x={-10} y={-3} />
      <Window x={-3} y={-3} />
      <Window x={6} y={-3} />
      <rect
        className="map-window map-window-bright"
        x="-10"
        y="4"
        width="9"
        height="5"
        rx="1"
      />
      <rect className="map-door" x="3" y="3" width="5" height="8" rx="2.5" />
      <path className="map-bracket" d="M13 -2H19V0" />
      <rect className="map-sign" x="16" y="0" width="6" height="5" rx="0.8" />
    </>
  ),
  church: () => (
    <>
      <rect
        className="map-wall map-wall-stone"
        x="-14"
        y="-4"
        width="18"
        height="15"
      />
      <path className="map-roof" d="M-15.5 -3 -5 -13 5.5 -3Z" />
      <path
        className="map-roof-snow"
        d="M-15.5 -3 -5 -13 5.5 -3 3 -3 -5 -10.5 -13 -3Z"
      />
      <rect
        className="map-wall map-wall-stone"
        x="4"
        y="-15"
        width="9"
        height="26"
      />
      <path className="map-roof" d="M3 -15 8.5 -33 14 -15Z" />
      <path className="map-roof-snow" d="M5.5 -23 8.5 -33 11.5 -23Z" />
      <circle className="map-window map-window-bright" cx="8.5" cy="-8" r="2" />
      <path className="map-window" d="M-10 2v-4a2 2 0 0 1 4 0v4Z" />
      <path className="map-window" d="M-3 2v-4a2 2 0 0 1 4 0v4Z" />
      <path className="map-door" d="M6 11V5a2.5 2.5 0 0 1 5 0v6Z" />
    </>
  ),
  tower: () => (
    <>
      <rect
        className="map-wall map-wall-stone"
        x="-6"
        y="-20"
        width="12"
        height="31"
      />
      <path className="map-roof" d="M-7.5 -20 0 -31 7.5 -20Z" />
      <path className="map-roof-snow" d="M-3.7 -25.5 0 -31 3.7 -25.5Z" />
      <circle className="map-clock" cx="0" cy="-12" r="4" />
      <path className="map-clock-hands" d="M0 -12V-15M0 -12H2.4" />
      <Window x={-1.8} y={-3} />
      <rect className="map-door" x="-2.5" y="4" width="5" height="7" rx="2.5" />
    </>
  ),
  mill: () => (
    <>
      <rect
        className="map-chimney map-chimney-tall"
        x="7"
        y="-26"
        width="4"
        height="20"
      />
      <g transform="translate(9 -27)">
        <Smoke />
      </g>
      <rect
        className="map-wall map-wall-brick"
        x="-13"
        y="-6"
        width="22"
        height="17"
      />
      <path className="map-roof" d="M-14.5 -5 -2 -14 10.5 -5Z" />
      <path
        className="map-roof-snow"
        d="M-14.5 -5 -2 -14 10.5 -5 7.5 -5 -2 -11.5 -11.5 -5Z"
      />
      <Window x={-10} y={-2} />
      <Window x={-4} y={-2} />
      <Window x={2} y={-2} />
      <circle className="map-wheel" cx="-13" cy="6" r="5" />
    </>
  ),
  station: () => (
    <>
      <rect
        className="map-wall map-wall-brick"
        x="-17"
        y="-7"
        width="34"
        height="14"
      />
      <path className="map-roof" d="M-19 -6 -14 -14H14L19 -6Z" />
      <path
        className="map-roof-snow"
        d="M-19 -6 -14 -14H14L19 -6H16L12 -12H-12L-16 -6Z"
      />
      <rect
        className="map-wall map-wall-brick"
        x="-4"
        y="-19"
        width="8"
        height="8"
      />
      <circle className="map-clock" cx="0" cy="-15" r="2.8" />
      <path className="map-clock-hands" d="M0 -15V-17M0 -15H1.6" />
      <Window x={-14} y={-4} />
      <Window x={-8} y={-4} />
      <Window x={4.5} y={-4} />
      <Window x={10.5} y={-4} />
      <rect className="map-door" x="-2" y="-3" width="4" height="10" rx="1" />
      <path className="map-canopy" d="M-20 7H20L17 11H-17Z" />
    </>
  ),
  grove: () => (
    <>
      <rect
        className="map-wall map-wall-wood"
        x="6"
        y="0"
        width="12"
        height="10"
      />
      <path className="map-roof" d="M4.5 1 12 -6 19.5 1Z" />
      <path
        className="map-roof-snow"
        d="M4.5 1 12 -6 19.5 1 17 1 12 -3.8 7 1Z"
      />
      <rect className="map-door" x="10" y="3" width="4" height="7" />
      {[
        [-12, 4, 0.85],
        [-3, -2, 1.15],
        [-16, -6, 0.7],
      ].map(([x, y, scale]) => (
        <g
          key={`${x}`}
          className="map-tree"
          transform={`translate(${x} ${y}) scale(${scale})`}
        >
          <path
            className="map-tree-leaves"
            d="M0 -15 8 -4H4L10 5H-10L-4 -4H-8Z"
          />
          <path className="map-tree-snow" d="M0 -15 4 -9.5H-4Z" />
          <rect
            className="map-tree-trunk"
            x="-1.5"
            y="5"
            width="3"
            height="4"
          />
        </g>
      ))}
    </>
  ),
  bakery: () => (
    <>
      <rect className="map-chimney" x="5" y="-19" width="3.5" height="7" />
      <g transform="translate(6.7 -20)">
        <Smoke />
      </g>
      <rect className="map-wall" x="-12" y="-9" width="24" height="20" />
      <path className="map-roof" d="M-14 -8 0 -19 14 -8Z" />
      <path
        className="map-roof-snow"
        d="M-14 -8 0 -19 14 -8 11 -8 0 -16.5 -11 -8Z"
      />
      <Window x={-8} y={-6} />
      <Window x={4.5} y={-6} />
      <path className="map-awning" d="M-13 0H13L11.5 4H-11.5Z" />
      <path
        className="map-awning-stripes"
        d="M-9 0 -8.3 4M-4.5 0 -4.2 4M0 0V4M4.5 0 4.2 4M9 0 8.3 4"
      />
      <rect
        className="map-window map-window-bright"
        x="-10"
        y="4.5"
        width="10"
        height="5.5"
        rx="0.8"
      />
      <rect className="map-door" x="3" y="4" width="5" height="7" rx="1" />
      <path className="map-bracket" d="M12 -3H18V-1" />
      <ellipse className="map-loaf" cx="18" cy="2" rx="4" ry="2.6" />
    </>
  ),
  toyshop: () => (
    <>
      <rect
        className="map-wall map-wall-blue"
        x="-13"
        y="-10"
        width="26"
        height="21"
      />
      <path className="map-roof" d="M-15 -9 -7 -20H7L15 -9Z" />
      <path
        className="map-roof-snow"
        d="M-15 -9 -7 -20H7L15 -9H12L6 -17.5H-6L-12 -9Z"
      />
      <rect
        className="map-sign map-sign-wide"
        x="-10"
        y="-7.5"
        width="20"
        height="3.6"
        rx="0.8"
      />
      <rect
        className="map-window map-window-bright"
        x="-11"
        y="-2"
        width="9"
        height="9"
        rx="1"
      />
      <rect
        className="map-window map-window-bright"
        x="2"
        y="-2"
        width="9"
        height="9"
        rx="1"
      />
      <circle className="map-toy map-toy-red" cx="-8" cy="4.5" r="1.4" />
      <circle className="map-toy map-toy-green" cx="-4.5" cy="5" r="1.2" />
      <rect
        className="map-toy map-toy-blue"
        x="4"
        y="3.2"
        width="2.6"
        height="2.6"
      />
      <circle className="map-toy map-toy-red" cx="8.4" cy="4.6" r="1.3" />
      <rect className="map-door" x="-1.8" y="3" width="3.6" height="8" rx="1" />
    </>
  ),
  townhouse: () => (
    <>
      <rect className="map-chimney" x="-6" y="-24" width="3.5" height="8" />
      <g transform="translate(-4.3 -25)">
        <Smoke />
      </g>
      <rect
        className="map-wall map-wall-brick"
        x="-8"
        y="-13"
        width="16"
        height="24"
      />
      <path className="map-roof" d="M-10 -12 0 -24 10 -12Z" />
      <path
        className="map-roof-snow"
        d="M-10 -12 0 -24 10 -12 7.6 -12 0 -21 -7.6 -12Z"
      />
      <Window x={-5.5} y={-9} />
      <Window x={2} y={-9} />
      <Window x={-5.5} y={-2} />
      <Window x={2} y={-2} />
      <rect
        className="map-door"
        x="-1.8"
        y="4"
        width="3.6"
        height="7"
        rx="1.8"
      />
    </>
  ),
  pond: () => (
    <>
      <path
        className="map-reeds"
        d="M-22 0v-6M-20 1v-8M-18 0v-5M21 3v-6M19 4v-8"
      />
      <ellipse className="map-pond" cx="0" cy="2" rx="19" ry="9" />
      <path className="map-pond-shine" d="M-12 0q8-4 16-3" />
      <g className="map-skater" transform="translate(-6 2)">
        <circle r="2" className="map-person-1" />
      </g>
      <g className="map-skater map-skater-late" transform="translate(6 3)">
        <circle r="2" className="map-person-2" />
      </g>
    </>
  ),
  tunnel: () => (
    <>
      <path
        className="map-hill"
        d="M-22 10C-16 -10 -6 -18 2 -18S18 -8 22 10Z"
      />
      <path
        className="map-hill-snow"
        d="M-14 -6C-8 -14 -2 -18 2 -18S12 -14 16 -6C10 -10 6 -8 2 -11S-8 -10 -14 -6Z"
      />
      <path className="map-portal" d="M-7 10V2a7 7 0 0 1 14 0v8Z" />
      <path
        className="map-portal-hole"
        d="M-4.5 10V2.5a4.5 4.5 0 0 1 9 0V10Z"
      />
    </>
  ),
}

export interface MapBuildingProps {
  kind: BuildingKind
  x: number
  y: number
  lit: boolean
}

/**
 * A little Victorian building beside the line, drawn to match the zone's name: station house,
 * church, shop, bakery, toy shop, inn, cottage, townhouse, clock tower, mill, a grove with a
 * shed, a skating pond or a tunnel. Windows glow warm and spill light on the snow; chimneys smoke.
 */
export default function MapBuilding({ kind, x, y, lit }: MapBuildingProps) {
  if (kind === 'bridge') return null
  return (
    <g
      className="map-building"
      data-kind={kind}
      data-lit={lit || undefined}
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.12)`}
      aria-hidden
    >
      <ellipse
        className="map-building-glow"
        cx="0"
        cy="10"
        rx="26"
        ry="10"
        fill="url(#map-glow)"
      />
      {drawings[kind]()}
    </g>
  )
}
