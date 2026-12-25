import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import toCModel from '../../src/toCModel'
import toCTypes from '../../src/toCTypes'
import { testApi } from '../testApi'

const start = ['/* SPDX-License-Identifier: MIT */']

describe('toCTypes', () => {
  const { header, source } = toCTypes(toCModel(testApi()), start)

  it('defines each limit the API declares', () => {
    const limited = toCTypes(
      toCModel({ ...testApi(), limits: { ITEM_LIMIT: 12, NAME_LENGTH: 31 } }),
      start
    ).header
    expect(limited).toContain(
      '#define API_ITEM_LIMIT 12\n#define API_NAME_LENGTH 31'
    )
    expect(header).not.toContain('@name The limits')
  })
  it('generates the frozen order of each packed type', () => {
    const Packed = Type.Object(
      { a: Type.Boolean(), b: Type.Boolean() },
      { $id: 'Packed', packed: ['b', 'a'] }
    )
    const packed = toCTypes(
      toCModel({ ...testApi(), schemas: [...testApi().schemas, Packed] }),
      start
    )
    expect(packed.source).toContain(
      'static const char *const api_packed_packed_names[] = {\n    "b",\n    "a",\n};'
    )
    expect(packed.source).toContain(
      '    {&api_packed_codec, {api_packed_packed_names, 2}},'
    )
    expect(packed.header).toContain(
      'const ApiCodecOrder *api_packed_order(const ApiCodecType *type);'
    )
    expect(header).not.toContain('api_packed_order')
  })
  it('refuses a packed order that misses a property', () => {
    const Packed = Type.Object(
      { a: Type.Boolean(), b: Type.Boolean() },
      { $id: 'Packed', packed: ['a'] }
    )
    expect(() =>
      toCModel({ ...testApi(), schemas: [...testApi().schemas, Packed] })
    ).toThrow('packed must list each property once')
  })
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
  it('declares the codec of each struct and no cJSON', () => {
    expect(header).toContain('extern const ApiCodecType api_item_codec;')
    expect(source).toContain('const ApiCodecType api_item_codec = {')
    expect(header).not.toContain('cJSON')
    expect(source).not.toContain('cJSON')
  })
  it('describes each field for the codec', () => {
    expect(source).toContain('        API_CODEC_MEMBER(ApiItem, id),')
    expect(source).toContain('        .rule.range = &api_range_1_1000,')
    expect(source).toContain('        .flags = API_CODEC_NULLABLE,')
    expect(source).toContain(
      'static const ApiCodecText api_text_1 = {.min_length = 1};'
    )
  })
  it('gives the defaults the schema states', () => {
    expect(source).toContain(
      'const ApiItem api_item_default = {\n    .name = "Item",\n};'
    )
  })
  it('writes a list from its iterator', () => {
    expect(header).toContain('    bool (*next)(void *context, ApiItem *out);')
    expect(header).toContain(
      'bool api_item_list_write(const void *value, ApiCodecWriter *writer);'
    )
    expect(source).toContain(
      'while (list->next && list->next(list->context, &item)) {'
    )
  })
  it('starts both files with the given lines', () => {
    expect(header.startsWith(`${start[0]}\n\n#ifndef API_TYPES_H`)).toBe(true)
    expect(source.startsWith(`${start[0]}\n\n#include "api_types.h"`)).toBe(
      true
    )
  })
})
