/* SPDX-License-Identifier: GPL-3.0-or-later */
import { composedDefault, toC, toOpenApi } from '@loconet-web-gateway/api-tools'
import schemaChecker from '@loconet-web-gateway/api-tools/schemaChecker'
import { describe, expect, it } from 'vitest'

import { api, TrainConfig } from '../src'

const check = schemaChecker(api)

describe('api', () => {
  it('compiles every component schema', () => {
    for (const schema of api.schemas) {
      expect(() => check(schema.$id as string, null)).not.toThrow()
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
    expect(defaults.complete).toBe(true)
    expect(check('TrainConfig', defaults.value)).toBeNull()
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
