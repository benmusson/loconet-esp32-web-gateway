/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CModel, CNamed, CStruct } from '../types'
import cDeclarations from '../utils/cDeclarations'
import {
  enumDefinitions,
  listDefinitions,
  structDefinitions,
  unionDefinitions,
} from '../utils/cDefinitions'
import cFieldTable from '../utils/cFieldTable'
import cPacked, { packedDeclarations } from '../utils/cPacked'
import type { CFile } from '../utils/cText'

function structSource(type: CStruct, defined: Set<string>): string[] {
  const table = cFieldTable(type)
  const rules = table.rules.filter((rule) => {
    if (defined.has(rule.name)) return false
    defined.add(rule.name)
    return true
  })
  return [
    ...rules.flatMap((rule) => [...rule.lines, '']),
    ...table.lines,
    '',
    ...structDefinitions(type),
  ]
}

function typeSource(type: CNamed, defined: Set<string>): string[] {
  switch (type.kind) {
    case 'enum':
      return enumDefinitions(type)
    case 'struct':
      return structSource(type, defined)
    case 'list':
      return listDefinitions(type)
    case 'union':
      return unionDefinitions(type)
  }
}

function limitDefines(limits: Readonly<Record<string, number>> = {}): string[] {
  const entries = Object.entries(limits)
  if (entries.length === 0) return []
  return [
    '/** @name The limits the API declares. @{ */',
    ...entries.map(([name, value]) => `#define API_${name} ${value}`),
    '/** @} */',
    '',
  ]
}

/**
 * Generate `api_types.h` and `api_types.c`: one struct or enum per type, with the field tables that stream it to and
 * from JSON and check it, and writers for lists and unions, built on the api_codec component.
 * @param model The types, from toCModel.
 * @param start The comment lines both files start with.
 * @returns The header and the source file.
 */
export default function toCTypes(model: CModel, start: string[]): CFile {
  const header = [
    ...start,
    '',
    '#ifndef API_TYPES_H',
    '#define API_TYPES_H',
    '',
    '#include <stdbool.h>',
    '#include <stddef.h>',
    '#include <stdint.h>',
    '',
    '#include "api_codec.h"',
    '',
    ...limitDefines(model.limits),
    ...model.types.flatMap(cDeclarations),
    ...packedDeclarations(model.types),
    '#endif',
    '',
  ]
  const defined = new Set<string>()
  const source = [
    ...start,
    '',
    '#include "api_types.h"',
    '',
    ...model.types.flatMap((type) => [...typeSource(type, defined), '']),
    ...cPacked(model.types),
  ]
  return { header: header.join('\n'), source: source.join('\n') }
}
