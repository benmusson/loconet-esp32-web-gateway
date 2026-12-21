/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  JsonValue,
  OpenApiDocument,
  SchemaObject,
} from '../../../../types/openApi'
import constraintsText from '../constraintsText'
import refName from '../refName'
import resolveRef from '../resolveRef'

interface NodeBase {
  description?: string
  nullable?: boolean
  constraints: string[]
}

export interface PropertyNode {
  name: string
  required: boolean
  schema: SchemaNode
}

export type SchemaNode = NodeBase &
  (
    | { kind: 'ref'; name: string; target: SchemaNode | null }
    | { kind: 'object'; properties: PropertyNode[]; keys: MapNode | null }
    | { kind: 'array'; items: SchemaNode | null }
    | { kind: 'union'; options: SchemaNode[] }
    | { kind: 'enum'; values: JsonValue[] }
    | { kind: 'scalar'; type: string }
  )

export interface MapNode {
  pattern: string | null
  value: SchemaNode
}

function isNull(schema: SchemaObject): boolean {
  return schema.type === 'null'
}

function scalarType(schema: SchemaObject): string {
  if (Array.isArray(schema.type)) return schema.type.join(' or ')
  return schema.type ?? 'any'
}

function describeUnion(
  document: OpenApiDocument,
  schema: SchemaObject,
  options: SchemaObject[],
  seen: ReadonlySet<string>
): SchemaNode {
  const nonNull = options.filter((option) => !isNull(option))
  const nullable = nonNull.length < options.length
  const base = {
    description: schema.description,
    constraints: constraintsText(schema),
  }
  if (
    nonNull.length > 0 &&
    nonNull.every((option) => option.const !== undefined)
  ) {
    const values = nonNull.map((option) => option.const as JsonValue)
    return { ...base, nullable, kind: 'enum', values }
  }
  if (nonNull.length === 1) {
    const only = describe(document, nonNull[0], seen)
    return {
      ...only,
      description: schema.description ?? only.description,
      nullable,
    }
  }
  const described = nonNull.map((option) => describe(document, option, seen))
  return { ...base, nullable, kind: 'union', options: described }
}

function describeMap(
  document: OpenApiDocument,
  schema: SchemaObject,
  seen: ReadonlySet<string>
): MapNode | null {
  const [pattern, value] =
    Object.entries(schema.patternProperties ?? {})[0] ?? []
  if (value) {
    const anyKey = pattern === '^(.*)$' || pattern === '^.*$'
    return {
      pattern: anyKey ? null : pattern,
      value: describe(document, value, seen),
    }
  }
  if (typeof schema.additionalProperties === 'object') {
    return {
      pattern: null,
      value: describe(document, schema.additionalProperties, seen),
    }
  }
  return null
}

function describe(
  document: OpenApiDocument,
  schema: SchemaObject,
  seen: ReadonlySet<string>
): SchemaNode {
  const base = {
    description: schema.description,
    constraints: constraintsText(schema),
  }
  if (schema.$ref) {
    const name = refName(schema.$ref)
    const target = resolveRef(document, schema.$ref)
    const expand = target && !seen.has(schema.$ref)
    return {
      ...base,
      kind: 'ref',
      name,
      target: expand
        ? describe(document, target, new Set([...seen, schema.$ref]))
        : null,
    }
  }
  const options = schema.anyOf ?? schema.oneOf
  if (options) return describeUnion(document, schema, options, seen)
  if (schema.allOf?.length === 1)
    return describe(document, schema.allOf[0], seen)
  if (schema.const !== undefined)
    return { ...base, kind: 'enum', values: [schema.const] }
  if (schema.enum) return { ...base, kind: 'enum', values: schema.enum }
  if (schema.type === 'array') {
    const items = schema.items ? describe(document, schema.items, seen) : null
    return { ...base, kind: 'array', items }
  }
  if (
    schema.type === 'object' ||
    schema.properties ||
    schema.patternProperties
  ) {
    const required = new Set(schema.required ?? [])
    const properties = Object.entries(schema.properties ?? {}).map(
      ([name, property]) => ({
        name,
        required: required.has(name),
        schema: describe(document, property, seen),
      })
    )
    return {
      ...base,
      kind: 'object',
      properties,
      keys: describeMap(document, schema, seen),
    }
  }
  return { ...base, kind: 'scalar', type: scalarType(schema) }
}

/**
 * A schema as a tree that is easy to render: `$ref`s are resolved (once per branch, so cycles
 * end), nullable unions are folded into their type and unions of constants become enums.
 * @param document The OpenAPI document the schema belongs to.
 * @param schema The schema.
 */
export default function describeSchema(
  document: OpenApiDocument,
  schema: SchemaObject
): SchemaNode {
  return describe(document, schema, new Set())
}
