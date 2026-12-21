/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CNamed } from '../../types'

const encodeOnly = new Set(['textPointer', 'json', 'list'])

/**
 * Check that every type a route receives can be decoded into fixed storage.
 * @param types Every type, marked with its usage.
 * @throws Error naming each field that can only be encoded.
 */
export default function checkDecodable(types: CNamed[]): void {
  const problems = types.flatMap((type) => {
    if (type.kind === 'union' && type.decode) {
      return [`Api${type.id} is a union, which can only be encoded`]
    }
    if (type.kind !== 'struct' || !type.decode) return []
    return type.fields
      .filter((field) => encodeOnly.has(field.value.kind))
      .map(
        (field) =>
          `Api${type.id}.${field.name} is received, so it needs bounds: a maxLength for a string, a maxItems for an array`
      )
  })
  if (problems.length > 0) {
    throw new Error(`The C codec can't decode:\n${problems.join('\n')}`)
  }
}
