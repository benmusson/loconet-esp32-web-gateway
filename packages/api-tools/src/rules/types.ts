/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SchemaErrorType } from './errorTypes'

/** The keywords a rule checks, as the API schema states them. */
export interface RuleKeywords {
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  pattern?: string
  minItems?: number
  maxItems?: number
  const?: string | number | boolean
  default?: unknown
}

/** What breaks a rule: the same type, path, rule, value and message TypeBox's Value.Errors gives. */
export interface SchemaError {
  type: SchemaErrorType
  schema: Rule
  path: string
  value: unknown
  message: string
}

/** One schema compiled into plain checks, with its keywords and parts to read limits from. */
export interface Rule extends RuleKeywords {
  properties?: Record<string, Rule>
  items?: Rule
  anyOf?: Rule[]
  check(value: unknown): boolean
  errors(value: unknown, path: string, out: SchemaError[]): void
}
