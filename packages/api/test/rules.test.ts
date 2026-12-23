/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import example from '../../sim/src/village/example.json' with { type: 'json' }
import { checkedSchemas } from '../src/ruleSchemas'
import { type Rule, rules, schemaErrors } from '../src/rules'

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

const WRONG: unknown[] = [
  undefined,
  null,
  true,
  -1,
  1.5,
  1e9,
  Number.NaN,
  '',
  'x'.repeat(300),
  '25:61',
  [],
  [1, 'two'],
  {},
]

const limits = (schema: Record<string, unknown>) =>
  Object.fromEntries(
    KEYWORDS.filter((key) => schema[key] !== undefined).map((key) => [
      key,
      schema[key],
    ])
  )

function typeboxErrors(schema: TSchema, value: unknown) {
  return [...Value.Errors(schema, value)].map((error) => ({
    type: error.type,
    path: error.path,
    value: error.value,
    message: error.message,
    schema: limits(error.schema),
  }))
}

function ruleErrors(rule: Rule, value: unknown) {
  return schemaErrors(rule, value).map((error) => ({
    type: error.type,
    path: error.path,
    value: error.value,
    message: error.message,
    schema: limits(error.schema as unknown as Record<string, unknown>),
  }))
}

function* paths(value: unknown, path: string[] = []): Generator<string[]> {
  yield path
  if (value === null || typeof value !== 'object') return
  for (const key of Object.keys(value)) {
    yield* paths((value as Record<string, unknown>)[key], [...path, key])
  }
}

function changed(value: unknown, path: string[], to: unknown): unknown {
  if (path.length === 0) return to
  const copy = structuredClone(value) as Record<string, unknown>
  let at = copy
  for (const key of path.slice(0, -1)) at = at[key] as Record<string, unknown>
  const last = path[path.length - 1]
  if (to === undefined) delete at[last]
  else at[last] = to
  return copy
}

function* cases(valid: unknown[]): Generator<unknown> {
  for (const value of valid) {
    yield value
    for (const path of paths(value)) {
      for (const wrong of WRONG) yield changed(value, path, wrong)
    }
  }
  yield* WRONG
}

const examples: Record<string, unknown[]> = { VillageConfig: [example] }

describe('rules', () => {
  for (const [name, schema] of Object.entries(checkedSchemas)) {
    it(`check and explain ${name} as TypeBox does`, () => {
      const rule = rules[name as keyof typeof rules] as Rule
      const valid = [Value.Create(schema), ...(examples[name] ?? [])]
      let count = 0
      for (const value of cases(valid)) {
        expect(rule.check(value)).toBe(Value.Check(schema, value))
        expect(ruleErrors(rule, value)).toEqual(typeboxErrors(schema, value))
        count++
      }
      expect(count).toBeGreaterThan(10)
    })
  }

  it('starts new values from the schemas’ defaults', async () => {
    const { defaults } = await import('../src/rules')
    expect(defaults.LightsConfig).toEqual(
      Value.Create(checkedSchemas.LightsConfig)
    )
    expect(defaults.VillageLights).toEqual(
      Value.Create(checkedSchemas.VillageLights)
    )
  })
})
