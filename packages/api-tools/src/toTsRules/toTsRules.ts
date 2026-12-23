/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Kind, type TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

import fileHeader from '../utils/fileHeader'

const KEYWORDS = [
  'minimum',
  'maximum',
  'minLength',
  'maxLength',
  'pattern',
  'minItems',
  'maxItems',
  'const',
] as const

const UNSUPPORTED = [
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'format',
  'uniqueItems',
  'contains',
  'minProperties',
  'maxProperties',
  'additionalProperties',
  'patternProperties',
]

const FACTORIES: Record<string, string> = {
  Integer: 'integer',
  Number: 'number',
  String: 'string',
  Boolean: 'boolean',
  Null: 'nullValue',
  Literal: 'literal',
  Union: 'union',
  Array: 'array',
  Object: 'object',
}

interface Emitter {
  lines: string[]
  names: Map<string, string>
  seen: Map<TSchema, string>
}

function keywords(schema: TSchema): string {
  const kept: Record<string, unknown> = {}
  for (const keyword of KEYWORDS) {
    if (schema[keyword] !== undefined) kept[keyword] = schema[keyword]
  }
  if (['string', 'number', 'boolean'].includes(typeof schema.default)) {
    kept.default = schema.default
  }
  return JSON.stringify(kept)
}

function children(schema: TSchema, emitter: Emitter): string[] {
  switch (schema[Kind]) {
    case 'Union':
      return [
        `[${schema.anyOf.map((option: TSchema) => rule(option, emitter)).join(', ')}]`,
      ]
    case 'Array':
      return [rule(schema.items, emitter)]
    case 'Object': {
      const properties = Object.entries(
        schema.properties as Record<string, TSchema>
      )
        .map(
          ([name, property]) =>
            `${JSON.stringify(name)}: ${rule(property, emitter)}`
        )
        .join(', ')
      return [`{ ${properties} }`, JSON.stringify(schema.required ?? [])]
    }
    default:
      return []
  }
}

function rule(schema: TSchema, emitter: Emitter): string {
  const known = emitter.seen.get(schema)
  if (known) return known
  const factory = FACTORIES[schema[Kind]]
  const unsupported = UNSUPPORTED.filter(
    (keyword) => schema[keyword] !== undefined
  )
  if (!factory || unsupported.length > 0) {
    throw new Error(
      `toTsRules: ${schema[Kind]} ${unsupported.join(' ')} isn't supported`
    )
  }
  const call = `${factory}(${[keywords(schema), ...children(schema, emitter)].join(', ')})`
  const existing = emitter.names.get(call)
  if (existing) {
    emitter.seen.set(schema, existing)
    return existing
  }
  const name = `r${emitter.names.size}`
  emitter.names.set(call, name)
  emitter.seen.set(schema, name)
  emitter.lines.push(`const ${name} = ${call}`)
  return name
}

/**
 * Generate a TypeScript module that checks values against API schemas without TypeBox at run time: each schema becomes
 * a rule built from the plain checks in `@loconet-web-gateway/api-tools/rules`, which give the same answers, error
 * types, paths and messages as TypeBox's Value.Check and Value.Errors. Identical parts are built once. Defaults are
 * worked out now with Value.Create.
 * @param license The SPDX license identifier.
 * @param notice Comment lines after the license line.
 * @param checked The schemas to check against, by name.
 * @param created The schemas whose default values the apps need, by name.
 * @param typesFrom The module the schemas' types come from.
 * @returns The module's source.
 */
export default function toTsRules(
  license: string,
  notice: string[],
  checked: Record<string, TSchema>,
  created: Record<string, TSchema>,
  typesFrom: string
): string {
  const emitter: Emitter = { lines: [], names: new Map(), seen: new Map() }
  const roots = Object.entries(checked).map(
    ([name, schema]) => `  ${name}: ${rule(schema, emitter)},`
  )
  const used = Object.values(FACTORIES).filter((factory) =>
    emitter.lines.some((line) => line.includes(` = ${factory}(`))
  )
  const defaults = Object.entries(created).map(
    ([name, schema]) =>
      `  ${name}: ${JSON.stringify(Value.Create(schema))} as ${name},`
  )
  return [
    ...fileHeader(license, notice),
    '',
    `import { ${used.sort().join(', ')} } from '@loconet-web-gateway/api-tools/rules'`,
    `import type { ${Object.keys(created).sort().join(', ')} } from '${typesFrom}'`,
    '',
    ...emitter.lines,
    '',
    '/** The rules of the API schemas the apps check values against, by schema name. */',
    'export const rules = {',
    ...roots,
    '}',
    '',
    '/** The default value of each schema the apps start new values from. */',
    'export const defaults = {',
    ...defaults,
    '}',
    '',
  ].join('\n')
}
