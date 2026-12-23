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

const writeParameters = [
  'const void *const value',
  'ApiCodecWriter *const writer',
]

/**
 * The writer of a list, which writes each item as the iterator gives it, also used for a struct's field holding one.
 * @param type The list.
 * @returns The lines.
 */
export function listDefinitions(type: CList): string[] {
  const name = typeName(type.id)
  const item = typeName(type.item.id)
  return functionBody(
    `bool ${functionPrefix(type.id)}_write`,
    writeParameters,
    [
      `const ${name} *const list = value;`,
      `${item} item;`,
      'bool first = true;',
      'api_codec_write_raw(writer, "[", 1);',
      'while (list->next && list->next(list->context, &item)) {',
      '    if (!first) api_codec_write_raw(writer, ",", 1);',
      '    first = false;',
      `    api_codec_write(&${functionPrefix(type.item.id)}_codec, &item, writer, NULL);`,
      '}',
      'api_codec_write_raw(writer, "]", 1);',
      'return !writer->failed;',
    ]
  )
}

/**
 * The writer of a union, which writes the member its tag names.
 * @param type The union.
 * @returns The lines.
 */
export function unionDefinitions(type: CUnion): string[] {
  const cases = type.members.flatMap((member) => [
    `case ${constantName(type.id, member.value)}:`,
    `    return api_codec_write(&${functionPrefix(member.struct.id)}_codec, &union_value->as.${memberName(member.value)}, writer, NULL);`,
  ])
  return functionBody(
    `bool ${functionPrefix(type.id)}_write`,
    writeParameters,
    [
      `const ${typeName(type.id)} *const union_value = value;`,
      `switch (union_value->${type.tag}) {`,
      ...cases,
      'default:',
      '    api_codec_write_text(writer, "null");',
      '    return !writer->failed;',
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
    `const ApiCodecType ${prefix}_codec = {`,
    `    .fields = ${prefix}_fields,`,
    `    .field_count = sizeof(${prefix}_fields) / sizeof(${prefix}_fields[0]),`,
    `    .size = sizeof(${typeName(type.id)}),`,
    ...(hasDefaults(type) ? [`    .defaults = &${prefix}_default,`] : []),
    '};',
  ]
}

/**
 * A struct's defaults and its api_codec description, which encode and decode it. The field table comes before it.
 * @param type The struct.
 * @returns The lines.
 */
export function structDefinitions(type: CStruct): string[] {
  return [...defaultsDefinition(type), ...codecDefinition(type)]
}
