/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiDefinition } from '../types'
import clientRoutes from '../utils/clientRoutes'
import fileHeader from '../utils/fileHeader'

/**
 * Generate a TypeScript module that maps each operationId to its method and path, for createClient. It holds no
 * schemas, so a web app that imports it doesn't bundle them. The module starts with the API's SPDX license line,
 * then the notice.
 * @param api The API definition.
 * @param notice Comment lines after the license line, such as where it came from.
 * @returns The module's source, formatted as Biome formats it.
 */
export default function toTsOperations(
  api: ApiDefinition,
  notice: string[] = []
): string {
  const entries = clientRoutes(api).flatMap((route) => [
    `  ${route.operationId}: {`,
    `    method: '${route.method.toUpperCase()}',`,
    `    path: '${route.path}',`,
    '  },',
  ])
  return [
    ...fileHeader(api.license, notice),
    '',
    '/** Where each operation is sent, by operationId. */',
    'export const operations = {',
    ...entries,
    '} as const',
    '',
  ].join('\n')
}
