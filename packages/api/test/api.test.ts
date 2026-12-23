/* SPDX-License-Identifier: GPL-3.0-or-later */
import { composedDefault, toC, toOpenApi } from '@loconet-web-gateway/api-tools'
import schemaChecker from '@loconet-web-gateway/api-tools/schemaChecker'
import { describe, expect, it } from 'vitest'

import {
  api,
  DEFAULT_TRACK,
  LightsConfig,
  TrainConfig,
  VillageConfig,
  VillageLights,
} from '../src'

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
  it('starts the lights disabled, with no location and house parties off', () => {
    const defaults = composedDefault(LightsConfig)
    expect(defaults.complete).toBe(true)
    expect(defaults.value).toMatchObject({
      wled: { enabled: false, address: '' },
      location: null,
      moments: {
        dusk: { enabled: true, weather: false },
        lights_out: { enabled: true, time: '23:00' },
        night_life: { enabled: true },
        house_party: { enabled: false },
      },
    })
    expect(check('LightsConfig', defaults.value)).toBeNull()
  })
  it('starts the village with no buildings on the default loop, scenery left to the app', () => {
    const defaults = composedDefault(VillageConfig)
    expect(defaults.complete).toBe(true)
    expect(defaults.value).toEqual({
      buildings: [],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: false,
    })
  })
  it('starts a new gateway with its two stations as the only zones', () => {
    expect(composedDefault(TrainConfig).value).toMatchObject({
      zones: [
        { name: 'Station 1', sensor: 2, station: true },
        { name: 'Station 2', sensor: 4, station: true },
      ],
    })
  })
  it('gives a building’s lights seven LEDs and a warm candle look by default', () => {
    expect(composedDefault(VillageLights).value).toMatchObject({
      led_count: 7,
      look: { color: [255, 146, 39, 0], effect: 'Candle Multi' },
    })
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
      'extern const ApiCodecType api_train_config_codec;'
    )
    expect(files['api_types.h']).not.toContain('cJSON')
  })
})
