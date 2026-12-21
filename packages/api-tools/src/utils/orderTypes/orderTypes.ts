/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CNamed, CValue } from '../../types'

function valueDependency(value: CValue): CNamed | undefined {
  if (value.kind === 'enum') return value.enum
  if (value.kind === 'object') return value.struct
  if (value.kind === 'list') return value.list
  return undefined
}

function dependencies(type: CNamed): CNamed[] {
  switch (type.kind) {
    case 'struct':
      return type.fields.flatMap((field) => valueDependency(field.value) ?? [])
    case 'list':
      return [type.item]
    case 'union':
      return type.members.map((member) => member.struct)
    default:
      return []
  }
}

/**
 * The types with each after every type it uses, so C declares them in a valid order.
 * @param types The types, in any order.
 * @returns The same types, ordered.
 */
export default function orderTypes(types: CNamed[]): CNamed[] {
  const ordered: CNamed[] = []
  const visited = new Set<CNamed>()
  const visit = (type: CNamed): void => {
    if (visited.has(type)) return
    visited.add(type)
    for (const dependency of dependencies(type)) visit(dependency)
    ordered.push(type)
  }
  for (const type of types) visit(type)
  return ordered
}
