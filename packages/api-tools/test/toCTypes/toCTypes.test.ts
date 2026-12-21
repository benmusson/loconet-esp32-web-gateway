import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import toCModel from '../../src/toCModel'
import toCTypes from '../../src/toCTypes'
import { testApi } from '../testApi'

const options = {
  headerName: 'api_types.h',
  guard: 'API_TYPES_H',
  license: 'MIT',
}

describe('toCTypes', () => {
  const { header, source } = toCTypes(toCModel(testApi()), options)

  it('declares enums with their names', () => {
    expect(header).toContain('    API_KIND_SMALL = 0,')
    expect(header).toContain('#define API_KIND_COUNT 2')
    expect(source).toContain('    [API_KIND_LARGE] = "large",')
  })
  it('declares structs with flags for optional and nullable fields', () => {
    expect(header).toContain('    char name[32];')
    expect(header).toContain('    bool has_note;\n    char note[16];')
    expect(header).toContain('    bool has_parent;\n    uint16_t parent;')
  })
  it('declares the encoder and decoder of each struct', () => {
    expect(header).toContain('cJSON *api_item_to_json(const ApiItem *value);')
    expect(header).toContain(
      'bool api_item_from_json(const cJSON *json, ApiItem *out, ApiError *error);'
    )
    expect(source).toContain(
      'return api_codec_decode(&api_item_codec, json, out, API_CODEC_STRICT, error);'
    )
  })
  it('describes each field for the codec', () => {
    expect(source).toContain('        API_CODEC_MEMBER(ApiItem, id),')
    expect(source).toContain('        .rule.range = &api_range_1_1000,')
    expect(source).toContain('        .flags = API_CODEC_NULLABLE,')
    expect(source).toContain(
      'static const ApiCodecText api_text_1 = {.min_length = 1};'
    )
  })
  it('gives defaults, and a lenient decoder only when every field has one', () => {
    expect(source).toContain(
      'const ApiItem api_item_default = {\n    .name = "Item",\n};'
    )
    expect(header).not.toContain('api_item_from_json_lenient')
  })
  it('encodes a list from its iterator', () => {
    expect(header).toContain('    bool (*next)(void *context, ApiItem *out);')
    expect(source).toContain(
      'while (value->next && value->next(value->context, &item)) {'
    )
  })
  it('makes a lenient decoder for a body whose fields all have defaults', () => {
    const api = testApi()
    api.routes[1].body = Type.Object({
      count: Type.Integer({ minimum: 0, maximum: 9, default: 3 }),
    })
    const types = toCTypes(toCModel(api), options)
    expect(types.header).toContain('api_create_item_body_from_json_lenient')
  })
  it('puts the notice after the license in both files', () => {
    const noticed = toCTypes(toCModel(testApi()), {
      ...options,
      notice: ['Generated.'],
    })
    const start = '/* SPDX-License-Identifier: MIT */\n/* Generated. */\n\n'
    expect(noticed.header.startsWith(start)).toBe(true)
    expect(noticed.source.startsWith(start)).toBe(true)
  })
})
