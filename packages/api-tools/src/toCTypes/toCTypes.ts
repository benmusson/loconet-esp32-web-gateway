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
import type { CFile } from '../utils/cText'

function listsInFields(types: CNamed[]): Set<string> {
  const ids = types.flatMap((type) =>
    type.kind === 'struct'
      ? type.fields.flatMap((field) =>
          field.value.kind === 'list' ? [field.value.list.id] : []
        )
      : []
  )
  return new Set(ids)
}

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

function typeSource(
  type: CNamed,
  defined: Set<string>,
  fieldLists: Set<string>
): string[] {
  switch (type.kind) {
    case 'enum':
      return enumDefinitions(type)
    case 'struct':
      return structSource(type, defined)
    case 'list':
      return listDefinitions(type, fieldLists.has(type.id))
    case 'union':
      return unionDefinitions(type)
  }
}

/**
 * Generate `api_types.h` and `api_types.c`: one struct or enum per type, with functions that encode it to cJSON
 * and decode and check it, built on the api_codec component.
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
    '#include "cJSON.h"',
    '',
    ...model.types.flatMap(cDeclarations),
    '#endif',
    '',
  ]
  const defined = new Set<string>()
  const fieldLists = listsInFields(model.types)
  const source = [
    ...start,
    '',
    '#include "api_types.h"',
    '',
    ...model.types.flatMap((type) => [
      ...typeSource(type, defined, fieldLists),
      '',
    ]),
  ]
  return { header: header.join('\n'), source: source.join('\n') }
}
