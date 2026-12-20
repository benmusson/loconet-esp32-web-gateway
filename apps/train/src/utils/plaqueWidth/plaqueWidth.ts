export const PLAQUE_LETTERS = 14

/**
 * The text on a zone's nameplate, shortened to fit, and how wide the plate is drawn.
 * @param name The zone's name.
 */
export default function plaqueWidth(name: string): {
  text: string
  width: number
} {
  const text =
    name.length > PLAQUE_LETTERS
      ? `${name.slice(0, PLAQUE_LETTERS - 1)}…`
      : name
  return { text, width: Math.round(text.length * 7.2 + 14) }
}
