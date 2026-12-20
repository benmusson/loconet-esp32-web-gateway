import { readFileSync } from 'node:fs'
import {
  componentSchemas,
  composedDefault,
  toCModel,
  toCRoutes,
  toCTypes,
  toOpenApi,
  toTsOperations,
} from '@esp32-web/api-tools'
import { Ajv } from 'ajv'
import { describe, expect, it } from 'vitest'

import { operationsCommand } from '../scripts/operationsCommand'
import { api, TrainConfig } from '../src'

function compiled() {
  const ajv = new Ajv({ strict: false })
  ajv.addSchema({ $id: 'api', components: { schemas: componentSchemas(api) } })
  return ajv
}

describe('api', () => {
  it('compiles every component schema', () => {
    const ajv = compiled()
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
  it('gives the train settings complete, valid defaults', () => {
    const defaults = composedDefault(TrainConfig as never)
    const validate = compiled().getSchema('api#/components/schemas/TrainConfig')
    expect(defaults.complete).toBe(true)
    expect(validate?.(defaults.value)).toBe(true)
  })
  it('generates C types and one handler per operation', () => {
    const model = toCModel(api)
    const { header } = toCRoutes(model, {
      headerName: 'api_routes.h',
      guard: 'API_ROUTES_H',
      tableName: 'api_routes',
      typesHeader: 'api_types.h',
      license: api.license,
    })
    const types = toCTypes(model, {
      headerName: 'api_types.h',
      guard: 'API_TYPES_H',
      license: api.license,
    })
    expect(
      header.match(/^esp_err_t api_[a-z_]+\(httpd_req_t \*req[,)]/gm)
    ).toHaveLength(
      api.routes.length + model.routes.flatMap((route) => route.replies).length
    )
    expect(types.header).toContain('bool api_train_config_from_json_lenient(')
  })
  it('has an up-to-date operations module', () => {
    const path = new URL('../src/operations.ts', import.meta.url)
    expect(readFileSync(path, 'utf8')).toBe(
      toTsOperations(api, operationsCommand)
    )
  })
})
