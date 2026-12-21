import {
  toCModel,
  toCRoutes,
  toCTypes,
  toOpenApi,
  toTsOperations,
} from '@esp32-web/api-tools'
import { api } from '@loconet-gateway/api'

import type { Files } from './syncFiles'

/** The generated API files, by folder in `generated/`. */
export interface ApiFiles {
  c: Files
  ts: Files
  openApi: string
}

/**
 * The lines each generated source file starts with.
 * @param hash The hash of the API's inputs.
 */
export function apiNotice(hash: string): string[] {
  return [
    'Generated from apps/api/src by npm run generate. Do not edit.',
    `Input sha256: ${hash}`,
  ]
}

/**
 * Generate the API's C types, codecs and routes, the web apps' operations table and the OpenAPI document.
 * @param hash The hash of the API's inputs, named in each file's header.
 */
export function apiFiles(hash: string): ApiFiles {
  const notice = apiNotice(hash)
  const model = toCModel(api)
  const types = toCTypes(model, {
    headerName: 'api_types.h',
    guard: 'API_TYPES_H',
    license: api.license,
    notice,
  })
  const routes = toCRoutes(model, {
    headerName: 'api_routes.h',
    guard: 'API_ROUTES_H',
    tableName: 'api_routes',
    typesHeader: 'api_types.h',
    license: api.license,
    notice,
  })
  return {
    c: {
      'api_types.h': types.header,
      'api_types.c': types.source,
      'api_routes.h': routes.header,
      'api_routes.c': routes.source,
    },
    ts: { 'operations.ts': toTsOperations(api, notice) },
    openApi: `${JSON.stringify(toOpenApi(api), null, 2)}\n`,
  }
}
