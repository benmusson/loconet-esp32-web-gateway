/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { JsonObject } from '../../types'

/** A schema as a JSON object, keeping the identity of the TypeBox object it came from. */
export type SchemaNode = JsonObject

/**
 * A schema as a plain node, for reading its keywords.
 * @param schema A TypeBox schema or any part of one.
 * @returns The same object.
 */
export function node(schema: unknown): SchemaNode {
  return schema as SchemaNode
}

function isNull(schema: SchemaNode): boolean {
  return schema.type === 'null'
}

/**
 * The members of a union, without null.
 * @param schema A schema with `anyOf`.
 * @returns The members that aren't null.
 */
export function unionMembers(schema: SchemaNode): SchemaNode[] {
  return (schema.anyOf as SchemaNode[]).filter((member) => !isNull(member))
}

/**
 * Whether a schema allows null: a union with a null member.
 * @param schema Any schema.
 * @returns Whether null is allowed.
 */
export function allowsNull(schema: SchemaNode): boolean {
  return (
    Array.isArray(schema.anyOf) && (schema.anyOf as SchemaNode[]).some(isNull)
  )
}

/**
 * The schema of the values a nullable schema allows besides null. A union of literals and null stays whole, as
 * it becomes one enum.
 * @param schema Any schema.
 * @returns The schema without null.
 */
export function withoutNull(schema: SchemaNode): SchemaNode {
  if (!allowsNull(schema)) return schema
  const members = unionMembers(schema)
  return members.length === 1 ? members[0] : schema
}

/**
 * Whether every member of a union is a string literal.
 * @param schema A schema with `anyOf`.
 * @returns Whether the union is an enum.
 */
export function isLiteralUnion(schema: SchemaNode): boolean {
  return unionMembers(schema).every(
    (member) => typeof member.const === 'string'
  )
}

/**
 * The objects a union of objects allows, with nested unions flattened, as for a message that is a snapshot or
 * any event.
 * @param schema A schema with `anyOf`.
 * @returns The object schemas.
 */
export function flattenUnion(schema: SchemaNode): SchemaNode[] {
  return unionMembers(schema).flatMap((member) =>
    Array.isArray(member.anyOf) ? flattenUnion(member) : [member]
  )
}

/**
 * The value of an object's string literal property, such as an event's `type`.
 * @param schema An object schema.
 * @param tag The property name.
 * @returns The literal, or undefined when the property isn't a string literal.
 */
export function tagValue(schema: SchemaNode, tag: string): string | undefined {
  const properties = schema.properties as SchemaNode | undefined
  const value = (properties?.[tag] as SchemaNode | undefined)?.const
  return typeof value === 'string' ? value : undefined
}
