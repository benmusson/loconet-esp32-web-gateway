import { describe, expect, it } from 'vitest'
import toCModel from '../../src/toCModel'
import toCRoutes from '../../src/toCRoutes'
import { testApi } from '../testApi'

const start = ['/* SPDX-License-Identifier: MIT */']

describe('toCRoutes', () => {
  const { header, source } = toCRoutes(toCModel(testApi()), start)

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
      'return web_server_send_with(req, "201 Created", api_item_list_write, body);'
    )
  })
  it('parses parameters and streams bodies before the handler runs', () => {
    expect(source).toContain(
      '    if (!api_codec_path_integer(req->uri, "id", 1, 1000, &id, &error)) {\n        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);\n    }'
    )
    expect(source).toContain(
      'web_server_read_codec(req, API_CREATE_ITEM_BODY_LIMIT, &api_item_codec, &body, &error)'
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
  it('includes the types and counts the route table', () => {
    expect(header).toContain('#include "api_types.h"')
    expect(header).toContain('extern const size_t api_routes_count;')
    expect(header).toMatch(/#define API_ROUTE_COUNT \d+/)
    expect(source).toContain('== API_ROUTE_COUNT, "API_ROUTE_COUNT is stale");')
    expect(source.startsWith(`${start[0]}\n\n#include "api_routes.h"`)).toBe(
      true
    )
  })
  it('rejects a parameter before the last segment', () => {
    const api = testApi()
    api.routes[0].path = '/api/items/{id}/parts'
    expect(() => toCRoutes(toCModel(api), start)).toThrow('last path segment')
  })
})
