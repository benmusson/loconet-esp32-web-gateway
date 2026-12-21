import {
  componentSchemas,
  composedDefault,
  toC,
  toOpenApi,
} from '@esp32-web/api-tools'
import { Ajv } from 'ajv'
import { describe, expect, it } from 'vitest'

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
    const defaults = composedDefault(TrainConfig)
    const validate = compiled().getSchema('api#/components/schemas/TrainConfig')
    expect(defaults.complete).toBe(true)
    expect(validate?.(defaults.value)).toBe(true)
  })
  it('generates C types and one handler per operation', () => {
    const files = toC(api)
    const handlers = api.routes.map(
      (route) =>
        `esp_err_t api_${route.operationId.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}(httpd_req_t *req`
    )
    for (const handler of handlers) {
      expect(files['api_routes.h']).toContain(handler)
    }
    expect(files['api_types.h']).toContain(
      'bool api_train_config_from_json_lenient('
    )
  })
})
