/**
 * A short time span for timings: `4.2 s` under 10 seconds, `42 s` under a minute, then `3:05`.
 * @param milliseconds The span.
 */
export default function formatSpan(milliseconds: number): string {
  const seconds = Math.max(0, milliseconds) / 1000
  if (seconds < 10) return `${seconds.toFixed(1)} s`
  if (seconds < 60) return `${Math.round(seconds)} s`
  const whole = Math.round(seconds)
  const minutes = Math.floor(whole / 60)
  return `${minutes}:${String(whole % 60).padStart(2, '0')}`
}
