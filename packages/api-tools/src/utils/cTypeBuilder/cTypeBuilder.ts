import type {
  CEnum,
  CField,
  CList,
  CNamed,
  CStruct,
  CUnion,
  CValue,
  JsonObject,
} from '../../types'
import { memberName, pascalCase } from '../cNames'
import composedDefault from '../composedDefault'
import flagKeys from '../flagKeys'
import integerType from '../integerType'
import patternSymbol from '../knownPatterns'
import {
  allowsNull,
  flattenUnion,
  isLiteralUnion,
  type SchemaNode,
  tagValue,
  unionMembers,
  withoutNull,
} from '../schemaNodes'

const unionTag = 'type'

export interface CTypeBuilder {
  /** The C value for a schema; @p hint names it when the schema has no `$id`. */
  value(schema: SchemaNode, hint: string, path: string): CValue
  /** The list type for an array with no maxItems. */
  list(items: SchemaNode, hint: string, path: string): CList
  /** The tagged union for a union of objects. */
  union(schema: SchemaNode, hint: string, path: string): CUnion
}

function unsupported(path: string, feature: string): Error {
  return new Error(`${path}: the C generator doesn't support ${feature}`)
}

function description(schema: SchemaNode): string | undefined {
  return typeof schema.description === 'string' ? schema.description : undefined
}

/**
 * Turns schemas into C types, giving each schema object one type however often it is used. A schema with an `$id`
 * is named after it; any other after where it is first used.
 * @returns The builder, and every type it made.
 */
export default function cTypeBuilder(): CTypeBuilder & { types: CNamed[] } {
  const bySchema = new Map<object, CNamed>()
  const byId = new Map<string, CNamed>()
  const lists = new Map<CStruct, CList>()
  const types: CNamed[] = []

  function register<T extends CNamed>(
    schema: object,
    type: T,
    path: string
  ): T {
    if (byId.has(type.id)) {
      throw new Error(
        `${path}: two different schemas are both named Api${type.id}`
      )
    }
    byId.set(type.id, type)
    bySchema.set(schema, type)
    types.push(type)
    return type
  }

  function nameOf(schema: SchemaNode, hint: string): string {
    return typeof schema.$id === 'string' ? schema.$id : hint
  }

  function known(schema: SchemaNode): CNamed | undefined {
    const named =
      typeof schema.$id === 'string' ? byId.get(schema.$id) : undefined
    return named ?? bySchema.get(schema)
  }

  function enumFor(schema: SchemaNode, hint: string, path: string): CEnum {
    const existing = known(schema)
    if (existing) return existing as CEnum
    const values = unionMembers(schema).map((member) => member.const as string)
    return register(
      schema,
      {
        kind: 'enum',
        id: nameOf(schema, hint),
        values,
        description: description(schema),
      },
      path
    )
  }

  function arrayField(
    schema: SchemaNode,
    hint: string,
    path: string
  ): Pick<CField, 'value' | 'nullable' | 'array'> {
    const items = schema.items as SchemaNode
    if (typeof schema.maxItems !== 'number') {
      return {
        value: { kind: 'list', list: builder.list(items, hint, path) },
        nullable: false,
      }
    }
    const minItems = typeof schema.minItems === 'number' ? schema.minItems : 0
    const maxItems = schema.maxItems
    return {
      value: builder.value(withoutNull(items), `${hint}Item`, `${path}[]`),
      nullable: allowsNull(items),
      array: { minItems, maxItems, counted: minItems !== maxItems },
    }
  }

  function field(
    name: string,
    schema: SchemaNode,
    required: boolean,
    parent: string,
    path: string
  ): CField {
    const fieldPath = `${path}.${name}`
    const nullable = allowsNull(schema)
    const inner = withoutNull(schema)
    if (nullable && !required)
      throw unsupported(fieldPath, 'a property both optional and nullable')
    const hint = `${parent}${pascalCase(name)}`
    const shape =
      inner.type === 'array'
        ? arrayField(inner, hint, fieldPath)
        : { value: builder.value(inner, hint, fieldPath), nullable }
    if (nullable && shape.array)
      throw unsupported(fieldPath, 'a nullable array')
    return {
      name,
      member: memberName(name),
      optional: !required,
      defaulted: composedDefault(schema).complete,
      description:
        typeof schema.$id === 'string' ? undefined : description(schema),
      ...shape,
    }
  }

  function structFor(schema: SchemaNode, hint: string, path: string): CStruct {
    const existing = known(schema)
    if (existing) return existing as CStruct
    const defaults = composedDefault(schema)
    const struct = register(
      schema,
      {
        kind: 'struct',
        id: nameOf(schema, hint),
        fields: [] as CField[],
        description: description(schema),
        defaults: defaults.value as JsonObject | undefined,
        complete: defaults.complete,
        encode: false,
        decode: false,
      } satisfies CStruct,
      path
    )
    const required = new Set((schema.required ?? []) as string[])
    const properties = schema.properties as Record<string, SchemaNode>
    struct.fields = Object.entries(properties).map(([name, property]) =>
      field(name, property, required.has(name), struct.id, path)
    )
    return struct
  }

  function recordValue(schema: SchemaNode, path: string): CValue {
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

  function objectValue(schema: SchemaNode, hint: string, path: string): CValue {
    if (schema.patternProperties) return recordValue(schema, path)
    if (!schema.properties) return { kind: 'json' }
    return { kind: 'object', struct: structFor(schema, hint, path) }
  }

  function stringValue(schema: SchemaNode, path: string): CValue {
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

  function constValue(schema: SchemaNode, path: string): CValue {
    if (typeof schema.const === 'string')
      return { kind: 'literal', value: schema.const }
    if (schema.const === true) return { kind: 'true' }
    throw unsupported(path, `the literal ${JSON.stringify(schema.const)}`)
  }

  function unionValue(schema: SchemaNode, hint: string, path: string): CValue {
    if (
      allowsNull(schema) &&
      unionMembers(schema).length > 1 &&
      !isLiteralUnion(schema)
    ) {
      throw unsupported(path, 'a nullable union of objects')
    }
    if (isLiteralUnion(schema))
      return { kind: 'enum', enum: enumFor(schema, hint, path) }
    throw unsupported(path, 'a union inside an object')
  }

  const builder: CTypeBuilder = {
    value(schema, hint, path) {
      if (Array.isArray(schema.anyOf)) return unionValue(schema, hint, path)
      if ('const' in schema) return constValue(schema, path)
      switch (schema.type) {
        case 'boolean':
          return { kind: 'bool' }
        case 'integer': {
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
        case 'string':
          return stringValue(schema, path)
        case 'object':
          return objectValue(schema, hint, path)
        case undefined:
          if (Object.keys(schema).every((key) => key === 'description'))
            return { kind: 'json' }
          throw unsupported(path, 'a schema with no type')
        default:
          throw unsupported(path, `type ${String(schema.type)}`)
      }
    },

    list(items, hint, path) {
      const value = builder.value(items, `${hint}Item`, `${path}[]`)
      if (value.kind !== 'object' || allowsNull(items)) {
        throw unsupported(
          path,
          'an array with no maxItems of anything but objects'
        )
      }
      const existing = lists.get(value.struct)
      if (existing) return existing
      const list: CList = {
        kind: 'list',
        id: `${value.struct.id}List`,
        item: value.struct,
        encode: false,
        decode: false,
      }
      lists.set(value.struct, list)
      return register({}, list, path)
    },

    union(schema, hint, path) {
      const existing = known(schema)
      if (existing) return existing as CUnion
      const members = flattenUnion(schema).map((member) => {
        const value = tagValue(member, unionTag)
        if (!value || !member.properties) {
          throw unsupported(
            path,
            `a union of objects without a string "${unionTag}" literal`
          )
        }
        return { value, struct: structFor(member, pascalCase(value), path) }
      })
      return register(
        schema,
        {
          kind: 'union',
          id: nameOf(schema, hint),
          tag: unionTag,
          members,
          description: description(schema),
          encode: false,
          decode: false,
        } satisfies CUnion,
        path
      )
    },
  }

  return { ...builder, types }
}
