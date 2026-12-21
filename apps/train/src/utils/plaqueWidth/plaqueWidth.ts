/* SPDX-License-Identifier: GPL-3.0-or-later */
const PLAQUE_LETTERS = 14

/**
 * The text on a zone's nameplate, shortened to fit, and how wide the plate is drawn.
 * @param name The zone's name.
 * @param scale How much larger than usual the lettering is, such as 1.15 for a station.
 */
export default function plaqueWidth(
  name: string,
  scale = 1
): {
  text: string
  width: number
} {
  const text =
    name.length > PLAQUE_LETTERS
      ? `${name.slice(0, PLAQUE_LETTERS - 1)}…`
      : name
  return { text, width: Math.round((text.length * 7.2 + 14) * scale) }
}
