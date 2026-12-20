export type TripVerdict =
  { kind: 'steady' } | { kind: 'slow' | 'fast'; difference: number }

const STEADY_MS = 1_000
const SLOW_SHARE = 0.2

/**
 * How a trip between zones compares with the average: slow when it took a fifth longer and at
 * least a second more, fast when that much quicker, otherwise steady.
 * @param gap How long the trip took, in ms.
 * @param average The average for that trip, in ms.
 */
export default function tripVerdict(gap: number, average: number): TripVerdict {
  const difference = gap - average
  const margin = Math.max(STEADY_MS, average * SLOW_SHARE)
  if (Math.abs(difference) < margin) return { kind: 'steady' }
  return { kind: difference > 0 ? 'slow' : 'fast', difference }
}
