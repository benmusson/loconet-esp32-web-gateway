import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { toCRoutes, toOpenApi } from '@esp32-web/api-tools'

import { api } from '../src'

const outputDirectory = process.argv[2]
if (!outputDirectory) {
  console.error('Usage: npm run generate -- <output directory>')
  process.exit(1)
}

mkdirSync(outputDirectory, { recursive: true })
writeFileSync(
  join(outputDirectory, 'openapi.json'),
  JSON.stringify(toOpenApi(api))
)
writeFileSync(
  join(outputDirectory, 'api_routes.h'),
  toCRoutes(api, {
    guard: 'API_ROUTES_H',
    handlerPrefix: 'api_',
    tableName: 'api_routes',
  })
)
