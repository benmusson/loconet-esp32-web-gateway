/* SPDX-License-Identifier: GPL-3.0-or-later */
import { SchemaErrorType } from './errorTypes'
import message from './message'
import type { Rule, RuleKeywords, SchemaError } from './types'

type Checks = Pick<Rule, 'check' | 'errors'>

const fail = (
  out: SchemaError[],
  type: SchemaErrorType,
  schema: Rule,
  path: string,
  value: unknown
) => {
  out.push({ type, schema, path, value, message: message(type, schema) })
}

const below = (limit: number | undefined, value: number) =>
  limit !== undefined && !(value <= limit)
const above = (limit: number | undefined, value: number) =>
  limit !== undefined && !(value >= limit)

function rule<Shape extends Rule>(
  keywords: RuleKeywords,
  checks: (self: Shape) => Checks
): Shape {
  const self = { ...keywords } as Shape
  return Object.assign(self, checks(self))
}

/** An integer with its bounds. */
export const integer = (keywords: RuleKeywords): Rule =>
  rule(keywords, (self) => ({
    check: (value) =>
      Number.isInteger(value) &&
      !below(self.maximum, value as number) &&
      !above(self.minimum, value as number),
    errors(value, path, out) {
      if (!Number.isInteger(value)) {
        return fail(out, SchemaErrorType.Integer, self, path, value)
      }
      if (below(self.maximum, value as number)) {
        fail(out, SchemaErrorType.IntegerMaximum, self, path, value)
      }
      if (above(self.minimum, value as number)) {
        fail(out, SchemaErrorType.IntegerMinimum, self, path, value)
      }
    },
  }))

/** A finite number with its bounds. */
export const number = (keywords: RuleKeywords): Rule =>
  rule(keywords, (self) => ({
    check: (value) =>
      Number.isFinite(value) &&
      !below(self.maximum, value as number) &&
      !above(self.minimum, value as number),
    errors(value, path, out) {
      if (!Number.isFinite(value)) {
        return fail(out, SchemaErrorType.Number, self, path, value)
      }
      if (below(self.maximum, value as number)) {
        fail(out, SchemaErrorType.NumberMaximum, self, path, value)
      }
      if (above(self.minimum, value as number)) {
        fail(out, SchemaErrorType.NumberMinimum, self, path, value)
      }
    },
  }))

/** A string with its length and pattern. */
export const string = (keywords: RuleKeywords): Rule =>
  rule(keywords, (self) => {
    const pattern = self.pattern === undefined ? null : new RegExp(self.pattern)
    const short = (text: string) => above(self.minLength, text.length)
    const long = (text: string) => below(self.maxLength, text.length)
    const unmatched = (text: string) => pattern !== null && !pattern.test(text)
    return {
      check: (value) =>
        typeof value === 'string' &&
        !short(value) &&
        !long(value) &&
        !unmatched(value),
      errors(value, path, out) {
        if (typeof value !== 'string') {
          return fail(out, SchemaErrorType.String, self, path, value)
        }
        if (short(value)) {
          fail(out, SchemaErrorType.StringMinLength, self, path, value)
        }
        if (long(value)) {
          fail(out, SchemaErrorType.StringMaxLength, self, path, value)
        }
        if (unmatched(value)) {
          fail(out, SchemaErrorType.StringPattern, self, path, value)
        }
      },
    }
  })

/** true or false. */
export const boolean = (keywords: RuleKeywords): Rule =>
  rule(keywords, (self) => ({
    check: (value) => typeof value === 'boolean',
    errors(value, path, out) {
      if (typeof value !== 'boolean') {
        fail(out, SchemaErrorType.Boolean, self, path, value)
      }
    },
  }))

/** null. */
export const nullValue = (keywords: RuleKeywords): Rule =>
  rule(keywords, (self) => ({
    check: (value) => value === null,
    errors(value, path, out) {
      if (value !== null) fail(out, SchemaErrorType.Null, self, path, value)
    },
  }))

/** One exact value. */
export const literal = (keywords: RuleKeywords): Rule =>
  rule(keywords, (self) => ({
    check: (value) => value === self.const,
    errors(value, path, out) {
      if (value !== self.const) {
        fail(out, SchemaErrorType.Literal, self, path, value)
      }
    },
  }))

/** Any of several rules; one error for the whole value when none matches. */
export const union = (
  keywords: RuleKeywords,
  anyOf: Rule[]
): Rule & { anyOf: Rule[] } =>
  rule({ ...keywords, anyOf } as RuleKeywords, (self) => ({
    check: (value) => anyOf.some((option) => option.check(value)),
    errors(value, path, out) {
      if (!self.check(value)) {
        fail(out, SchemaErrorType.Union, self, path, value)
      }
    },
  }))

/** A list whose items all follow @p items. */
export const array = <Items extends Rule>(
  keywords: RuleKeywords,
  items: Items
): Rule & { items: Items } =>
  rule({ ...keywords, items } as RuleKeywords, (self) => ({
    check: (value) =>
      Array.isArray(value) &&
      !above(self.minItems, value.length) &&
      !below(self.maxItems, value.length) &&
      Array.from(value).every((item) => items.check(item)),
    errors(value, path, out) {
      if (!Array.isArray(value)) {
        return fail(out, SchemaErrorType.Array, self, path, value)
      }
      if (above(self.minItems, value.length)) {
        fail(out, SchemaErrorType.ArrayMinItems, self, path, value)
      }
      if (below(self.maxItems, value.length)) {
        fail(out, SchemaErrorType.ArrayMaxItems, self, path, value)
      }
      Array.from(value).forEach((item, index) => {
        items.errors(item, `${path}/${index}`, out)
      })
    },
  }))

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** An object of named properties, the ones listed in @p required required. */
export const object = <Properties extends Record<string, Rule>>(
  keywords: RuleKeywords,
  properties: Properties,
  required: string[]
): Rule & { properties: Properties } =>
  rule({ ...keywords, properties } as RuleKeywords, (self) => {
    const names = Object.keys(properties)
    const needed = new Set(required)
    const present = (value: Record<string, unknown>, name: string) =>
      needed.has(name) || value[name] !== undefined
    return {
      check: (value) =>
        isObject(value) &&
        names.every(
          (name) => !present(value, name) || properties[name].check(value[name])
        ),
      errors(value, path, out) {
        if (!isObject(value)) {
          return fail(out, SchemaErrorType.Object, self, path, value)
        }
        const keys = Object.getOwnPropertyNames(value)
        for (const name of required) {
          if (!keys.includes(name)) {
            fail(
              out,
              SchemaErrorType.ObjectRequiredProperty,
              properties[name],
              `${path}/${name}`,
              undefined
            )
          }
        }
        for (const name of names) {
          if (present(value, name)) {
            properties[name].errors(value[name], `${path}/${name}`, out)
          }
        }
      },
    }
  })
