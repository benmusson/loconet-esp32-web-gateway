export const SPEED_MAX = 126

/**
 * A throttle speed limited to 0..126 and rounded to a whole step.
 * @param speed Any number.
 */
export default function clampSpeed(speed: number): number {
  return Math.min(SPEED_MAX, Math.max(0, Math.round(speed)))
}
