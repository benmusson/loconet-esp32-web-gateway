/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CField, CStruct, CValue, Json, JsonObject } from '../../types'
import { constantName, hasFlag, hasMember } from '../cSymbols'
import { cString } from '../cText'

function flags(json: Json): string {
  let mask = 0
  let values = 0
  for (const [key, on] of Object.entries(json as JsonObject)) {
    mask |= 1 << Number(key)
    if (on === true) values |= 1 << Number(key)
  }
  const hex = (bits: number) => `0x${(bits >>> 0).toString(16)}u`
  return `{.mask = ${hex(mask)}, .values = ${hex(values)}}`
}

function scalar(value: CValue, json: Json, path: string): string {
  switch (value.kind) {
    case 'bool':
      return json ? 'true' : 'false'
    case 'integer':
      return String(json)
    case 'text':
      return cString(String(json))
    case 'enum':
      return constantName(value.enum.id, String(json))
    case 'flags':
      return flags(json)
    default:
      throw new Error(
        `${path}: the C generator can't give a ${value.kind} a default`
      )
  }
}

function braced(indent: string, lines: string[]): string[] {
  return [`${indent}    {`, ...lines, `${indent}    },`]
}

function arrayLines(
  field: CField,
  items: Json[],
  indent: string,
  path: string
): string[] {
  const value = field.value
  if (field.nullable) {
    throw new Error(
      `${path}: the C generator can't give an array of nullable items a default`
    )
  }
  const count = field.array?.counted
    ? [`${indent}.${field.member}_count = ${items.length},`]
    : []
  if (value.kind !== 'object') {
    const list = items.map((item) => scalar(value, item, path)).join(', ')
    return [`${indent}.${field.member} = {${list}},`, ...count]
  }
  const elements = items.flatMap((item) =>
    braced(
      `${indent}    `,
      structLines(
        value.struct,
        item as JsonObject,
        `${indent}            `,
        path
      )
    )
  )
  return [`${indent}.${field.member} =`, ...braced(indent, elements), ...count]
}

function fieldLines(
  field: CField,
  json: Json,
  indent: string,
  path: string
): string[] {
  const fieldPath = `${path}.${field.name}`
  if (json === null) return []
  const flag =
    hasFlag(field) && !field.array
      ? [`${indent}.${hasMember(field)} = true,`]
      : []
  const value = field.value
  if (value.kind === 'literal' || value.kind === 'true') return flag
  if (field.array) return arrayLines(field, json as Json[], indent, fieldPath)
  if (value.kind === 'object') {
    const lines = structLines(
      value.struct,
      json as JsonObject,
      `${indent}        `,
      fieldPath
    )
    return lines.length > 0
      ? [...flag, `${indent}.${field.member} =`, ...braced(indent, lines)]
      : []
  }
  return [
    ...flag,
    `${indent}.${field.member} = ${scalar(value, json, fieldPath)},`,
  ]
}

/**
 * The designated initializers that give a struct a JSON value, laid out as clang-format lays out nested braces.
 * @param struct The struct.
 * @param json Its value; missing properties are left zero.
 * @param indent The spaces before each designator.
 * @param path Where the value is, for errors.
 * @returns The lines.
 */
export default function structLines(
  struct: CStruct,
  json: JsonObject,
  indent: string,
  path: string
): string[] {
  return struct.fields
    .filter((field) => json[field.name] !== undefined)
    .flatMap((field) => fieldLines(field, json[field.name], indent, path))
}
