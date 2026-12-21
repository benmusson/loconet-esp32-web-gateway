/* SPDX-License-Identifier: GPL-3.0-or-later */
import unescapePointer from '../unescapePointer'

/**
 * The name a reference gives its schema: its last path segment.
 * @param ref A reference such as `#/components/schemas/Slot`.
 */
export default function refName(ref: string): string {
  return unescapePointer(ref.split('/').at(-1) ?? ref)
}
