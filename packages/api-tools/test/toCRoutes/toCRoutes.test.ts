import { describe, expect, it } from 'vitest'
import toCRoutes, { handlerName } from '../../src/toCRoutes'
import { testApi } from '../testApi'

const options = {
  guard: 'API_ROUTES_H',
  handlerPrefix: 'api_',
  tableName: 'api_routes',
}

describe('toCRoutes', () => {
  const header = toCRoutes(testApi(), options)

  it('declares one handler per operation', () => {
    expect(header).toContain('esp_err_t api_get_item(httpd_req_t *req);')
    expect(header).toContain('esp_err_t api_create_item(httpd_req_t *req);')
  })
  it('turns a trailing parameter into a wildcard', () => {
    expect(header).toContain(
      '{.uri = "/api/items/*", .method = HTTP_GET, .handler = api_get_item},'
    )
  })
  it('marks WebSocket routes', () => {
    expect(header).toContain('.handler = api_events, .is_websocket = true}')
  })
  it('lists exact paths before parameterised ones', () => {
    expect(header.indexOf('"/api/items"')).toBeLessThan(
      header.indexOf('"/api/items/*"')
    )
  })
  it('rejects a parameter before the last segment', () => {
    const api = testApi()
    api.routes[0].path = '/api/items/{id}/parts'
    expect(() => toCRoutes(api, options)).toThrow('last path segment')
  })
})

describe('handlerName', () => {
  it('converts camelCase to snake_case with the prefix', () => {
    expect(handlerName('listSlotsNow', 'api_')).toBe('api_list_slots_now')
  })
})
