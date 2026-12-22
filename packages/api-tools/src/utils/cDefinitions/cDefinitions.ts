/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CEnum, CList, CStruct, CUnion } from '../../types'
import structLines from '../cInitializer'
import { cList } from '../cLayout'
import { memberName } from '../cNames'
import {
  constantName,
  constantPrefix,
  functionPrefix,
  hasDefaults,
  hasLenientDecoder,
  typeName,
} from '../cSymbols'
import { cString } from '../cText'

function functionBody(
  head: string,
  parameters: string[],
  body: string[]
): string[] {
  return [
    ...cList('', head, parameters, ' {'),
    ...body.map((line) => `    ${line}`),
    '}',
  ]
}

/**
 * The name table and api_codec description of an enum.
 * @param type The enum.
 * @returns The lines.
 */
export function enumDefinitions(type: CEnum): string[] {
  const prefix = functionPrefix(type.id)
  const count = `${constantPrefix(type.id)}_COUNT`
  return [
    `const char *const ${prefix}_names[${count}] = {`,
    ...type.values.map(
      (value) => `    [${constantName(type.id, value)}] = ${cString(value)},`
    ),
    '};',
    '',
    `static const ApiCodecEnum ${prefix}_enum = {`,
    `    .names = ${prefix}_names,`,
    `    .count = ${count},`,
    '};',
  ]
}

/**
 * The encoder of a list, and the field encoder for structs that hold one.
 * @param type The list.
 * @param isField Whether a struct holds the list, which needs the field encoder.
 * @returns The lines.
 */
export function listDefinitions(type: CList, isField: boolean): string[] {
  const prefix = functionPrefix(type.id)
  const item = typeName(type.item.id)
  const encoder = functionBody(
    `cJSON *${prefix}_to_json`,
    [`const ${typeName(type.id)} *const value`],
    [
      'cJSON *const array = cJSON_CreateArray();',
      `${item} item;`,
      'while (value->next && value->next(value->context, &item)) {',
      `    cJSON_AddItemToArray(array, ${functionPrefix(type.item.id)}_to_json(&item));`,
      '}',
      'return array;',
    ]
  )
  const member = functionBody(
    `static cJSON *${prefix}_member`,
    ['const void *const member'],
    [`return ${prefix}_to_json(member);`]
  )
  return [...encoder, ...(isField ? ['', ...member] : [])]
}

/**
 * The encoder of a union, which encodes the member its tag names.
 * @param type The union.
 * @returns The lines.
 */
export function unionDefinitions(type: CUnion): string[] {
  const cases = type.members.flatMap((member) => [
    `case ${constantName(type.id, member.value)}:`,
    `    return ${functionPrefix(member.struct.id)}_to_json(&value->as.${memberName(member.value)});`,
  ])
  return functionBody(
    `cJSON *${functionPrefix(type.id)}_to_json`,
    [`const ${typeName(type.id)} *const value`],
    [
      `switch (value->${type.tag}) {`,
      ...cases,
      'default:',
      '    return cJSON_CreateNull();',
      '}',
    ]
  )
}

function defaultsDefinition(type: CStruct): string[] {
  if (!hasDefaults(type) || !type.defaults) return []
  const lines = structLines(type, type.defaults, '    ', typeName(type.id))
  const name = `const ${typeName(type.id)} ${functionPrefix(type.id)}_default`
  if (lines.length === 0) return [`${name} = {0};`, '']
  return [`${name} = {`, ...lines, '};', '']
}

function codecDefinition(type: CStruct): string[] {
  const prefix = functionPrefix(type.id)
  return [
    `static const ApiCodecType ${prefix}_codec = {`,
    `    .fields = ${prefix}_fields,`,
    `    .field_count = sizeof(${prefix}_fields) / sizeof(${prefix}_fields[0]),`,
    `    .size = sizeof(${typeName(type.id)}),`,
    ...(hasDefaults(type) ? [`    .defaults = &${prefix}_default,`] : []),
    '};',
  ]
}

function decoder(type: CStruct, suffix: string, mode: string): string[] {
  const prefix = functionPrefix(type.id)
  const parameters = [
    'const cJSON *const json',
    `${typeName(type.id)} *const out`,
    'ApiError *const error',
  ]
  const call = `return api_codec_decode(&${prefix}_codec, json, out, ${mode}, error);`
  return [
    '',
    ...functionBody(`bool ${prefix}_from_json${suffix}`, parameters, [call]),
  ]
}

function wrappers(type: CStruct): string[] {
  const prefix = functionPrefix(type.id)
  const encoder = functionBody(
    `cJSON *${prefix}_to_json`,
    [`const ${typeName(type.id)} *const value`],
    [`return api_codec_encode(&${prefix}_codec, value);`]
  )
  return [
    ...(type.encode ? ['', ...encoder] : []),
    ...(type.decode ? decoder(type, '', 'API_CODEC_STRICT') : []),
    ...(hasLenientDecoder(type)
      ? decoder(type, '_lenient', 'API_CODEC_LENIENT')
      : []),
  ]
}

/**
 * A struct's defaults, its api_codec description and its encode and decode functions. The field table comes
 * before it.
 * @param type The struct.
 * @returns The lines.
 */
export function structDefinitions(type: CStruct): string[] {
  return [
    ...defaultsDefinition(type),
    ...codecDefinition(type),
    ...wrappers(type),
  ]
}
