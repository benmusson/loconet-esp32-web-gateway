/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CValue } from '../../types'
import flagKeys from '../flagKeys'
import integerType from '../integerType'
import patternSymbol from '../knownPatterns'
import type { SchemaNode } from '../schemaNodes'

/**
 * The error for a schema feature the C generator can't turn into C.
 * @param path Where the schema is.
 * @param feature What it uses, such as `a nullable array`.
 * @returns The error.
 */
export function unsupported(path: string, feature: string): Error {
  return new Error(`${path}: the C generator doesn't support ${feature}`)
}

/**
 * The C value of an integer schema, in the smallest type that holds its range.
 * @param schema An integer schema.
 * @returns The value.
 */
export function integerValue(schema: SchemaNode): CValue {
  const minimum =
    typeof schema.minimum === 'number' ? schema.minimum : undefined
  const maximum =
    typeof schema.maximum === 'number' ? schema.maximum : undefined
  return {
    kind: 'integer',
    type: integerType(minimum, maximum),
    minimum,
    maximum,
  }
}

/**
 * The C value of a string schema: a char array when it has a maxLength, else a pointer that can only be sent.
 * @param schema A string schema.
 * @param path Where it is, for errors.
 * @returns The value.
 */
export function stringValue(schema: SchemaNode, path: string): CValue {
  if (typeof schema.maxLength !== 'number') {
    if (schema.pattern)
      throw unsupported(path, 'a pattern on a string with no maxLength')
    return { kind: 'textPointer' }
  }
  return {
    kind: 'text',
    minLength: typeof schema.minLength === 'number' ? schema.minLength : 0,
    maxLength: schema.maxLength,
    pattern:
      typeof schema.pattern === 'string'
        ? patternSymbol(schema.pattern, path)
        : undefined,
  }
}

/**
 * The C value of a literal: a string literal, or `true`.
 * @param schema A schema with `const`.
 * @param path Where it is, for errors.
 * @returns The value.
 */
export function constValue(schema: SchemaNode, path: string): CValue {
  if (typeof schema.const === 'string')
    return { kind: 'literal', value: schema.const }
  if (schema.const === true) return { kind: 'true' }
  throw unsupported(path, `the literal ${JSON.stringify(schema.const)}`)
}

/**
 * The C value of a record: free-form JSON when its values are any schema, or flags when it maps numbers 0 to 31 to
 * booleans.
 * @param schema An object schema with `patternProperties`.
 * @param path Where it is, for errors.
 * @returns The value.
 */
export function recordValue(schema: SchemaNode, path: string): CValue {
  const entries = Object.entries(
    schema.patternProperties as Record<string, SchemaNode>
  )
  if (entries.length !== 1)
    throw unsupported(path, 'a record with several key patterns')
  const [pattern, values] = entries[0]
  if (Object.keys(values).length === 0) return { kind: 'json' }
  const keys = flagKeys(pattern)
  if (values.type !== 'boolean' || !keys) {
    throw unsupported(
      path,
      `a record other than numbers 0 to 31 to booleans (${pattern})`
    )
  }
  return { kind: 'flags', ...keys }
}
