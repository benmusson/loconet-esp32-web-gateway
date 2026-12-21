/* SPDX-License-Identifier: GPL-3.0-or-later */
import toCModel from '../toCModel'
import toCRoutes from '../toCRoutes'
import toCTypes from '../toCTypes'
import type { ApiDefinition } from '../types'
import fileHeader from '../utils/fileHeader'

/** The generated C files, by file name. */
export type CFiles = {
  'api_types.h': string
  'api_types.c': string
  'api_routes.h': string
  'api_routes.c': string
}

/**
 * Generate the C for an API: its types and codecs in `api_types`, and its route layer in `api_routes`. Each file
 * starts with the API's SPDX license line, then the notice.
 * @param api The API definition.
 * @param notice Comment lines after the license line, such as where the files came from.
 * @returns The files, by name.
 * @throws When a schema or route uses something the C layer doesn't support.
 */
export default function toC(api: ApiDefinition, notice: string[] = []): CFiles {
  const model = toCModel(api)
  const start = fileHeader(api.license, notice)
  const types = toCTypes(model, start)
  const routes = toCRoutes(model, start)
  return {
    'api_types.h': types.header,
    'api_types.c': types.source,
    'api_routes.h': routes.header,
    'api_routes.c': routes.source,
  }
}
