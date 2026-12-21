export interface LoopSpec {
  keyframes: Keyframe[]
  duration: number
  easing?: string
  alternate?: boolean
}

const fade = (from: number, to: number) => [{ opacity: from }, { opacity: to }]

const rise = (x: number, y: number, from: number, to: number) => [
  { opacity: 0.9, transform: `translate(0, 0) scale(${from})` },
  { opacity: 0, transform: `translate(${x}px, ${y}px) scale(${to})` },
]

const ORBIT: [number, number][] = [
  [15, 0],
  [10.6, 4.2],
  [0, 6],
  [-10.6, 4.2],
  [-15, 0],
  [-10.6, -4.2],
  [0, -6],
  [10.6, -4.2],
  [15, 0],
]

/**
 * The village's endless little movements, each one cheap for the compositor: what moves, for how
 * long and how.
 */
const loops = {
  skate: {
    keyframes: ORBIT.map(([x, y]) => ({
      transform: `translate(${x}px, ${y}px)`,
    })),
    duration: 7_800,
    easing: 'linear',
  },
  twinkle: { keyframes: fade(0.2, 1), duration: 1_600, alternate: true },
  chimney: { keyframes: rise(-5, -16, 0.6, 2), duration: 3_400 },
  pulse: {
    keyframes: [
      { opacity: 0.9, transform: 'scale(0.5)' },
      { opacity: 0, transform: 'scale(1.5)' },
    ],
    duration: 1_800,
  },
  puff: { keyframes: rise(-4, -18, 0.6, 2.2), duration: 2_200 },
  breathe: { keyframes: fade(0.55, 1), duration: 900, alternate: true },
  ring: {
    keyframes: [
      { opacity: 0.9, transform: 'scale(0.6)' },
      { opacity: 0, transform: 'scale(2.2)' },
    ],
    duration: 900,
  },
  burst: { keyframes: rise(2, -18, 0.6, 2.4), duration: 800 },
} satisfies Record<string, LoopSpec>

export type LoopName = keyof typeof loops

export default loops

/**
 * A snowflake falling the height of the map, drifting a little sideways.
 * @param height The map's height in its own units.
 * @param duration How long one fall takes.
 */
export function snowfallLoop(height: number, duration: number): LoopSpec {
  return {
    keyframes: [
      { transform: 'translate(0, -8px)' },
      { transform: `translate(12px, ${height + 8}px)` },
    ],
    duration,
    easing: 'linear',
  }
}
