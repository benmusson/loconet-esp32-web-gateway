export type RunningPace = 'slow' | 'medium' | 'fast'

const SHARE: Record<RunningPace, number> = {
  slow: 0.35,
  medium: 0.55,
  fast: 0.75,
}

/**
 * The running speed for a pace, as a share of the train's top speed.
 * @param pace Slow, medium or fast.
 * @param topSpeed The train's top speed, 1 to 126.
 */
export function paceSpeed(pace: RunningPace, topSpeed: number): number {
  return Math.max(1, Math.round(SHARE[pace] * topSpeed))
}

/**
 * The pace closest to a running speed.
 * @param speed The running speed.
 * @param topSpeed The train's top speed, 1 to 126.
 */
export default function runningPace(
  speed: number,
  topSpeed: number
): RunningPace {
  const paces = Object.keys(SHARE) as RunningPace[]
  const distance = (pace: RunningPace) =>
    Math.abs(paceSpeed(pace, topSpeed) - speed)
  return paces.reduce((best, pace) =>
    distance(pace) < distance(best) ? pace : best
  )
}
