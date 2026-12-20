/**
 * A calm, minute-sized estimate of when the train gets somewhere: `soon`, `in 1 min`, `in 4 min`.
 * @param milliseconds The estimated time until it arrives.
 */
export default function arrivalText(milliseconds: number): string {
  const minutes = Math.round(milliseconds / 60_000)
  return minutes < 1 ? 'soon' : `in ${minutes} min`
}
