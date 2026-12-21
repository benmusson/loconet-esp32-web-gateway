/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CField, CIntegerType, CStruct, CValue } from '../../types'
import {
  codecKind,
  functionPrefix,
  hasFlag,
  hasMember,
  typeName,
} from '../cSymbols'
import { cString } from '../cText'

export interface CRule {
  name: string
  lines: string[]
}

export interface CFieldTable {
  /** Rules the table refers to, each defined once before the first table that uses it. */
  rules: CRule[]
  lines: string[]
}

const limits: Record<CIntegerType, [string, string]> = {
  uint8_t: ['0', 'UINT8_MAX'],
  uint16_t: ['0', 'UINT16_MAX'],
  uint32_t: ['0', 'UINT32_MAX'],
  int32_t: ['INT32_MIN', 'INT32_MAX'],
  int64_t: ['INT64_MIN', 'INT64_MAX'],
}

function numberName(value: number): string {
  return String(value).replace('-', 'm')
}

function rangeRule(
  minimum: number | undefined,
  maximum: number | undefined,
  type: CIntegerType
): CRule | undefined {
  if (minimum === undefined && maximum === undefined) return undefined
  const [lowest, highest] = limits[type]
  const minimumName =
    minimum === undefined ? (lowest === '0' ? '0' : 'min') : numberName(minimum)
  const maximumName = maximum === undefined ? 'max' : numberName(maximum)
  const name = `api_range_${minimumName}_${maximumName}`
  const minimumText = minimum === undefined ? lowest : String(minimum)
  const maximumText = maximum === undefined ? highest : String(maximum)
  return {
    name,
    lines: [
      `static const ApiCodecRange ${name} = {.minimum = ${minimumText}, .maximum = ${maximumText}};`,
    ],
  }
}

function textRule(minLength: number, pattern: string | undefined): CRule {
  const suffix = pattern ? `_${pattern.replace(/^api_codec_/, '')}` : ''
  const name = `api_text_${minLength}${suffix}`
  const patternField = pattern ? `, .pattern = &${pattern}` : ''
  return {
    name,
    lines: [
      `static const ApiCodecText ${name} = {.min_length = ${minLength}${patternField}};`,
    ],
  }
}

function arrayRule(struct: CStruct, field: CField): CRule | undefined {
  if (!field.array) return undefined
  const name = `${functionPrefix(struct.id)}_${field.member}_array`
  const count = field.array.counted
    ? [
        `    .counted = true,`,
        `    .count_offset = offsetof(${typeName(struct.id)}, ${field.member}_count),`,
      ]
    : []
  return {
    name,
    lines: [
      `static const ApiCodecArray ${name} = {`,
      `    .min_items = ${field.array.minItems},`,
      `    .max_items = ${field.array.maxItems},`,
      ...count,
      '};',
    ],
  }
}

interface ValueRule {
  designator?: string
  rule?: CRule
}

function boundsRule(
  value: CValue
): { member: string; rule: CRule } | undefined {
  switch (value.kind) {
    case 'integer': {
      const rule = rangeRule(value.minimum, value.maximum, value.type)
      return rule && { member: 'range', rule }
    }
    case 'flags': {
      const rule = rangeRule(value.minimum, value.maximum, 'uint8_t')
      return rule && { member: 'range', rule }
    }
    case 'text':
      return { member: 'text', rule: textRule(value.minLength, value.pattern) }
    default:
      return undefined
  }
}

function valueRule(struct: CStruct, value: CValue): ValueRule {
  switch (value.kind) {
    case 'enum':
      return {
        designator: `.rule.enumeration = &${functionPrefix(value.enum.id)}_enum`,
      }
    case 'object':
      return {
        designator: `.rule.type = &${functionPrefix(value.struct.id)}_codec`,
      }
    case 'literal':
      return { designator: `.rule.literal = ${cString(value.value)}` }
    case 'list':
      return {
        designator: `.rule.encode = ${functionPrefix(value.list.id)}_member`,
      }
  }
  const bounds = struct.decode ? boundsRule(value) : undefined
  if (!bounds) return {}
  return {
    designator: `.rule.${bounds.member} = &${bounds.rule.name}`,
    rule: bounds.rule,
  }
}

function flags(field: CField): string | undefined {
  const names = [
    ...(field.optional ? ['API_CODEC_OPTIONAL'] : []),
    ...(field.nullable ? ['API_CODEC_NULLABLE'] : []),
    ...(field.defaulted ? ['API_CODEC_DEFAULTED'] : []),
  ]
  return names.length > 0 ? names.join(' | ') : undefined
}

function hasMemberValue(field: CField): boolean {
  return field.value.kind !== 'literal' && field.value.kind !== 'true'
}

function entry(
  struct: CStruct,
  field: CField
): { lines: string[]; rules: CRule[] } {
  const type = typeName(struct.id)
  const array = arrayRule(struct, field)
  const { designator, rule } = valueRule(struct, field.value)
  const flagText = flags(field)
  const member = field.array ? 'API_CODEC_ITEMS' : 'API_CODEC_MEMBER'
  const designators = [
    `.name = ${cString(field.name)}`,
    `.kind = ${codecKind(field.value)}`,
    ...(flagText ? [`.flags = ${flagText}`] : []),
    ...(hasMemberValue(field) ? [`${member}(${type}, ${field.member})`] : []),
    ...(hasFlag(field)
      ? [`.has_offset = offsetof(${type}, ${hasMember(field)})`]
      : []),
    ...(array ? [`.array = &${array.name}`] : []),
    ...(designator ? [designator] : []),
  ]
  return {
    lines: [
      '    {',
      ...designators.map((text) => `        ${text},`),
      '    },',
    ],
    rules: [...(rule ? [rule] : []), ...(array ? [array] : [])],
  }
}

/**
 * The api_codec field table for a struct, and the rules it refers to.
 * @param struct The struct.
 * @returns The rules and the table's lines.
 */
export default function cFieldTable(struct: CStruct): CFieldTable {
  const entries = struct.fields.map((field) => entry(struct, field))
  const name = `${functionPrefix(struct.id)}_fields`
  return {
    rules: entries.flatMap((item) => item.rules),
    lines: [
      `static const ApiCodecField ${name}[] = {`,
      ...entries.flatMap((item) => item.lines),
      '};',
    ],
  }
}
