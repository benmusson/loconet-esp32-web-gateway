import { componentSchemas, toCRoutes, toOpenApi } from '@esp32-web/api-tools'
import { Ajv } from 'ajv'
import { describe, expect, it } from 'vitest'

import { api } from '../src'

describe('api', () => {
  it('compiles every component schema', () => {
    const ajv = new Ajv({ strict: false })
    ajv.addSchema({
      $id: 'api',
      components: { schemas: componentSchemas(api) },
    })
    for (const schema of api.schemas) {
      expect(
        ajv.getSchema(`api#/components/schemas/${schema.$id}`)
      ).toBeDefined()
    }
  })
  it('references only schemas it defines', () => {
    const text = JSON.stringify(toOpenApi(api))
    const references = [...text.matchAll(/"#\/components\/schemas\/([^"]+)"/g)]
    const defined = new Set(api.schemas.map((schema) => schema.$id))
    for (const [, name] of references) expect(defined).toContain(name)
  })
  it('generates one C handler per operation', () => {
    const { header } = toCRoutes(api, {
      headerName: 'api_routes.h',
      guard: 'API_ROUTES_H',
      handlerPrefix: 'api_',
      tableName: 'api_routes',
    })
    expect(header.match(/^esp_err_t api_/gm)).toHaveLength(api.routes.length)
  })
})
