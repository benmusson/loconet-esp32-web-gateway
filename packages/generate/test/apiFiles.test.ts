import { describe, expect, it } from 'vitest'

import { apiFiles } from '../src/apiFiles'

describe('apiFiles', () => {
  const hash = 'a'.repeat(64)
  const files = apiFiles(hash)

  it('marks each file as generated after its license line', () => {
    for (const text of [
      ...Object.values(files.c),
      ...Object.values(files.ts),
    ]) {
      expect(String(text).split('\n').slice(0, 3)).toEqual([
        '/* SPDX-License-Identifier: GPL-3.0-or-later */',
        '/* Generated from packages/api/src by npm run generate. Do not edit. */',
        `/* Input sha256: ${hash} */`,
      ])
    }
  })
  it('writes the OpenAPI document as indented JSON', () => {
    expect(JSON.parse(files.openApi).openapi).toMatch(/^3\.1/)
    expect(files.openApi.endsWith('}\n')).toBe(true)
  })
})
