import type { ApiDefinition } from '../types'
import clientRoutes from '../utils/clientRoutes'

/**
 * Generate a TypeScript module that maps each operationId to its method and path, for createClient. It holds no
 * schemas, so a web app that imports it doesn't bundle them.
 * @param api The API definition.
 * @param command The command that regenerates the module, named in its header.
 * @returns The module's source, formatted as Biome formats it.
 */
export default function toTsOperations(
  api: ApiDefinition,
  command: string
): string {
  const entries = clientRoutes(api).flatMap((route) => [
    `  ${route.operationId}: {`,
    `    method: '${route.method.toUpperCase()}',`,
    `    path: '${route.path}',`,
    '  },',
  ])
  return [
    `/** Where each operation is sent, by operationId. Generated from the route table by \`${command}\`; don't edit. */`,
    'export const operations = {',
    ...entries,
    '} as const',
    '',
  ].join('\n')
}
