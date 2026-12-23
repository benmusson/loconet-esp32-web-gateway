/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'
import {
  rules,
  type SchemaError,
  schemaErrors,
} from '@loconet-web-gateway/api/rules'

import schemaMessage, { schemaPath } from '../../../../utils/schemaMessage'

/** One thing wrong with pasted layout text: where in it, and what. */
export interface LayoutJsonError {
  path: string
  message: string
}

/** Pasted layout text read: the layout when it can be used, otherwise what is wrong with it. */
export type LayoutJson =
  | { layout: VillageConfig; errors: [] }
  | { layout: null; errors: LayoutJsonError[] }

const MOST_ERRORS = 8
const GENERAL = 'Check this setting.'

function message(error: SchemaError): string {
  const words = schemaMessage(error, 'items')
  return words === GENERAL ? `${error.message}.` : words
}

/**
 * Layout text pasted in, read as JSON and checked against the API's own schema for the village layout.
 * @param text The text.
 */
export default function readLayoutJson(text: string): LayoutJson {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return {
      layout: null,
      errors: [{ path: '', message: `Not JSON: ${message}` }],
    }
  }
  if (rules.VillageConfig.check(value)) {
    return { layout: value as VillageConfig, errors: [] }
  }
  const errors = schemaErrors(rules.VillageConfig, value)
    .slice(0, MOST_ERRORS)
    .map((error) => ({
      path: schemaPath(error) || 'layout',
      message: message(error),
    }))
  return { layout: null, errors }
}
