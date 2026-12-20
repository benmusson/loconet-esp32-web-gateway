/**
 * A position part of the way from one point on the loop to another, always moving forward, so
 * going from near the end of the loop to its start passes the finish line instead of going back.
 * @param from The starting fraction, 0 to 1.
 * @param to The target fraction, 0 to 1.
 * @param progress How far along, 0 to 1.
 * @returns A fraction from 0 to 1.
 */
export default function forwardFraction(
  from: number,
  to: number,
  progress: number
): number {
  const distance = (((to - from) % 1) + 1) % 1
  const position = from + distance * Math.min(1, Math.max(0, progress))
  return ((position % 1) + 1) % 1
}
