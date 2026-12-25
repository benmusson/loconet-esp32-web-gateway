/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CNamed, CStruct } from '../../types'
import { functionPrefix } from '../cSymbols'
import { cString, docComment } from '../cText'

function packedStructs(types: CNamed[]): CStruct[] {
  return types.filter(
    (type): type is CStruct => type.kind === 'struct' && !!type.packed
  )
}

function namesName(type: CStruct): string {
  return `${functionPrefix(type.id)}_packed_names`
}

/**
 * The declarations of the packed types table and its lookup, when any type is packed.
 * @param types Every type.
 * @returns The lines.
 */
export function packedDeclarations(types: CNamed[]): string[] {
  if (packedStructs(types).length === 0) return []
  return [
    ...docComment(
      'The types a packed saved form keeps as arrays of their values, each with the frozen order of its values.'
    ),
    'extern const ApiCodecPacked api_packed_types[];',
    '',
    'extern const size_t api_packed_type_count;',
    '',
    ...docComment(
      "The order a packed saved form keeps @p type's values in, or NULL to keep it an object. An ApiCodecPack."
    ),
    'const ApiCodecOrder *api_packed_order(const ApiCodecType *type);',
    '',
  ]
}

/**
 * Each packed type's names, the table of packed types and `api_packed_order`, which looks one up.
 * @param types Every type.
 * @returns The lines.
 */
export default function cPacked(types: CNamed[]): string[] {
  const packed = packedStructs(types)
  if (packed.length === 0) return []
  return [
    ...packed.flatMap((type) => [
      `static const char *const ${namesName(type)}[] = {`,
      ...(type.packed ?? []).map((name) => `    ${cString(name)},`),
      '};',
      '',
    ]),
    'const ApiCodecPacked api_packed_types[] = {',
    ...packed.map(
      (type) =>
        `    {&${functionPrefix(type.id)}_codec, {${namesName(type)}, ${type.packed?.length}}},`
    ),
    '};',
    '',
    `const size_t api_packed_type_count = ${packed.length};`,
    '',
    'const ApiCodecOrder *api_packed_order(const ApiCodecType *const type) {',
    '    for (size_t i = 0; i < api_packed_type_count; i++) {',
    '        if (api_packed_types[i].type == type) return &api_packed_types[i].order;',
    '    }',
    '    return NULL;',
    '}',
    '',
  ]
}
