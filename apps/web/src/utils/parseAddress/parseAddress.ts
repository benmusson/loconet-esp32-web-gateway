/**
 * A whole-number address typed by the user, or null when it is not one in range.
 * @param text The typed text.
 * @param min The lowest valid address.
 * @param max The highest valid address.
 */
export default function parseAddress(
  text: string,
  min: number,
  max: number
): number | null {
  if (!/^\s*\d+\s*$/.test(text)) return null
  const address = Number(text)
  return address >= min && address <= max ? address : null
}
