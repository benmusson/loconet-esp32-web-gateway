/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A JSON pointer segment with its escapes (`~1`, `~0`, percent-encoding) undone.
 * @param segment One segment of a pointer such as `#/components/schemas/Slot`.
 */
export default function unescapePointer(segment: string): string {
  return decodeURIComponent(segment).replace(/~1/g, '/').replace(/~0/g, '~')
}
