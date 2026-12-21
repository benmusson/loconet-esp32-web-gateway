import { describe, expect, it } from 'vitest'

import { apiFiles } from '../src/apiFiles'

describe('apiFiles', () => {
  const hash = 'a'.repeat(64)
  const files = apiFiles(hash)

  it('marks each C file as generated after its license line', () => {
    for (const text of Object.values(files.c)) {
      expect(String(text).split('\n').slice(0, 3)).toEqual([
        '/* SPDX-License-Identifier: GPL-3.0-or-later */',
        '/* Generated from apps/api/src by npm run generate. Do not edit. */',
        `/* Input sha256: ${hash} */`,
      ])
    }
  })
  it('marks the operations module as generated', () => {
    expect(String(files.ts['operations.ts'])).toMatch(
      /^\/\/ Generated from apps\/api\/src by npm run generate\. Do not edit\.\n\/\/ Input sha256: a{64}\n/
    )
  })
  it('writes the OpenAPI document as indented JSON', () => {
    expect(JSON.parse(files.openApi).openapi).toMatch(/^3\.1/)
    expect(files.openApi.endsWith('}\n')).toBe(true)
  })
})
