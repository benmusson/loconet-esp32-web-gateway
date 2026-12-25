/* SPDX-License-Identifier: GPL-3.0-or-later */

import { api } from '@loconet-web-gateway/api'
import {
  checkedSchemas,
  createdSchemas,
} from '@loconet-web-gateway/api/ruleSchemas'
import {
  toC,
  toOpenApi,
  toTsOperations,
  toTsRules,
} from '@loconet-web-gateway/api-tools'

import type { Files } from './syncFiles'

/** The generated API files, by folder in `generated/`. */
export interface ApiFiles {
  c: Files
  ts: Files
  openApi: string
}

function notice(hash: string): string[] {
  return [
    'Generated from packages/api/src by npm run generate. Do not edit.',
    `Input sha256: ${hash}`,
  ]
}

/**
 * Generate the API's C types, codecs and routes, the web apps' operations table and schema rules, and the OpenAPI
 * document.
 * @param hash The hash of the API's inputs, named in each file's header.
 */
export function apiFiles(hash: string): ApiFiles {
  return {
    c: toC(api, notice(hash)),
    ts: {
      'operations.ts': toTsOperations(api, notice(hash)),
      'rules.ts': toTsRules(
        api.license,
        notice(hash),
        checkedSchemas,
        createdSchemas,
        '../../packages/api/src/schemas'
      ),
    },
    openApi: `${JSON.stringify(toOpenApi(api), null, 2)}\n`,
  }
}
