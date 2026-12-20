/**
 * How long the last full lap took, in words, such as `last lap 42 s` or `last lap 1 min 5 s`.
 * @param milliseconds `last_lap_ms` from the train status, or null before a full lap.
 * @returns The text, or null when there is no lap time yet.
 */
export default function lapTimeText(
  milliseconds: number | null
): string | null {
  if (milliseconds === null) return null
  const seconds = Math.round(milliseconds / 1_000)
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  if (minutes === 0) return `last lap ${seconds} s`
  return rest === 0
    ? `last lap ${minutes} min`
    : `last lap ${minutes} min ${rest} s`
}
