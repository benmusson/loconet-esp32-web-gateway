import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { toCModel, toCRoutes, toCTypes, toOpenApi } from '@esp32-web/api-tools'

import { api } from '../src'

const outputDirectory = process.argv[2]
if (!outputDirectory) {
  console.error('Usage: npm run generate -- <output directory>')
  process.exit(1)
}

const model = toCModel(api)
const types = toCTypes(model, {
  headerName: 'api_types.h',
  guard: 'API_TYPES_H',
  license: api.license,
})
const routes = toCRoutes(model, {
  headerName: 'api_routes.h',
  guard: 'API_ROUTES_H',
  tableName: 'api_routes',
  typesHeader: 'api_types.h',
  license: api.license,
})

const files: Record<string, string> = {
  'openapi.json': JSON.stringify(toOpenApi(api)),
  'api_types.h': types.header,
  'api_types.c': types.source,
  'api_routes.h': routes.header,
  'api_routes.c': routes.source,
}

mkdirSync(outputDirectory, { recursive: true })
for (const [name, text] of Object.entries(files)) {
  writeFileSync(join(outputDirectory, name), text)
}
