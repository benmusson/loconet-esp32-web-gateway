/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CNamed, CValue } from '../../types'

type Direction = 'encode' | 'decode'

function markValue(value: CValue, direction: Direction): void {
  if (value.kind === 'object') markUsage(value.struct, direction)
  if (value.kind === 'list') markUsage(value.list, direction)
}

/**
 * Mark a type, and every type inside it, as encoded or decoded.
 * @param type The type a route sends or receives.
 * @param direction Whether it is sent (encode) or received (decode).
 */
export default function markUsage(type: CNamed, direction: Direction): void {
  if (type.kind === 'enum' || type[direction]) return
  type[direction] = true
  if (type.kind === 'struct') {
    for (const field of type.fields) markValue(field.value, direction)
  } else if (type.kind === 'list') {
    markUsage(type.item, direction)
  } else {
    for (const member of type.members) markUsage(member.struct, direction)
  }
}
