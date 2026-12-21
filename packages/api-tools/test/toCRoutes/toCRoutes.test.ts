import { describe, expect, it } from 'vitest'
import toCModel from '../../src/toCModel'
import toCRoutes from '../../src/toCRoutes'
import { testApi } from '../testApi'

const options = {
  headerName: 'api_routes.h',
  guard: 'API_ROUTES_H',
  tableName: 'api_routes',
  typesHeader: 'api_types.h',
  license: 'MIT',
}

describe('toCRoutes', () => {
  const { header, source } = toCRoutes(toCModel(testApi()), options)

  it('declares a typed handler per operation', () => {
    expect(header).toContain(
      'esp_err_t api_get_item(httpd_req_t *req, uint16_t id);'
    )
    expect(header).toContain(
      'esp_err_t api_create_item(httpd_req_t *req, const ApiItem *body);'
    )
    expect(header).toContain('esp_err_t api_events(httpd_req_t *req);')
  })
  it('declares a reply function per success status', () => {
    expect(header).toContain(
      'esp_err_t api_get_item_ok(httpd_req_t *req, const ApiItem *body);'
    )
    expect(header).toContain(
      'esp_err_t api_create_item_created(httpd_req_t *req, const ApiItemList *body);'
    )
    expect(source).toContain(
      'return web_server_send_json(req, "201 Created", api_item_list_to_json(body));'
    )
  })
  it('parses parameters and bodies before the handler runs', () => {
    expect(source).toContain(
      'if (!api_codec_path_integer(req->uri, "id", 1, 1000, &id, &error)) return api_route_reject(req, &error);'
    )
    expect(source).toContain(
      'const bool parsed = api_item_from_json(json, &body, &error);'
    )
    expect(source).toContain('return api_create_item(req, &body);')
    expect(source).toMatch(/#define API_CREATE_ITEM_BODY_LIMIT \d+/)
  })
  it('routes wrapped operations through their wrapper', () => {
    expect(source).toContain(
      '{.uri = "/api/items/*", .method = HTTP_GET, .handler = api_route_get_item},'
    )
    expect(source).toContain('.handler = api_events, .is_websocket = true}')
  })
  it('lists exact paths before parameterised ones', () => {
    expect(source.indexOf('"/api/items"')).toBeLessThan(
      source.indexOf('"/api/items/*"')
    )
  })
  it('starts both files with the license', () => {
    expect(header.startsWith('/* SPDX-License-Identifier: MIT */')).toBe(true)
    expect(source.startsWith('/* SPDX-License-Identifier: MIT */')).toBe(true)
  })
  it('puts the notice after the license', () => {
    const noticed = toCRoutes(toCModel(testApi()), {
      ...options,
      notice: ['Generated.'],
    })
    expect(noticed.header).toContain(
      '/* SPDX-License-Identifier: MIT */\n/* Generated. */\n\n'
    )
  })
  it('rejects a parameter before the last segment', () => {
    const api = testApi()
    api.routes[0].path = '/api/items/{id}/parts'
    expect(() => toCRoutes(toCModel(api), options)).toThrow('last path segment')
  })
})
