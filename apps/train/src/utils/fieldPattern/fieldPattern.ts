/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * A field path with each list index written as `*`, so `zones.2.name` reads `zones.*.name`: the key of tables about
 * every item of a list.
 * @param path The field's path.
 */
export default function fieldPattern(path: string): string {
  return path.replace(/(^|\.)\d+(?=\.|$)/g, '$1*')
}
