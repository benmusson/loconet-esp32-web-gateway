/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Parsed JSON, or the text itself when it is not JSON.
 * @param text The text to parse.
 */
export default function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
