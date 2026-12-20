import { describe, expect, it } from 'vitest'
import toCRoutes from '../../src/toCRoutes'
import { testApi } from '../testApi'

const options = {
  headerName: 'api_routes.h',
  guard: 'API_ROUTES_H',
  handlerPrefix: 'api_',
  tableName: 'api_routes',
}

describe('toCRoutes', () => {
  const { header, source } = toCRoutes(testApi(), options)

  it('declares one handler per operation', () => {
    expect(header).toContain('esp_err_t api_get_item(httpd_req_t *req);')
    expect(header).toContain('esp_err_t api_create_item(httpd_req_t *req);')
  })
  it('turns a trailing parameter into a wildcard', () => {
    expect(source).toContain(
      '{.uri = "/api/items/*", .method = HTTP_GET, .handler = api_get_item},'
    )
  })
  it('marks WebSocket routes', () => {
    expect(source).toContain('.handler = api_events, .is_websocket = true}')
  })
  it('lists exact paths before parameterised ones', () => {
    expect(source.indexOf('"/api/items"')).toBeLessThan(
      source.indexOf('"/api/items/*"')
    )
  })
  it('declares the table in the header and defines it in the source', () => {
    expect(header).toContain('extern const httpd_uri_t api_routes[];')
    expect(source).toContain('#include "api_routes.h"')
    expect(source).toContain('const size_t api_routes_count =')
  })
  it('rejects a parameter before the last segment', () => {
    const api = testApi()
    api.routes[0].path = '/api/items/{id}/parts'
    expect(() => toCRoutes(api, options)).toThrow('last path segment')
  })
})
