import { formatDuration } from '@loconet-gateway/common'

/**
 * How long the last full lap took, in words, such as `last lap 42 s` or `last lap 1 min 5 s`.
 * @param milliseconds `last_lap_ms` from the train status, or null before a full lap.
 * @returns The text, or null when there is no lap time yet.
 */
export default function lapTimeText(
  milliseconds: number | null
): string | null {
  return milliseconds === null
    ? null
    : `last lap ${formatDuration(milliseconds)}`
}
