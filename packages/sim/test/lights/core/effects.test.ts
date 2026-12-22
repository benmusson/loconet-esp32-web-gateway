/* SPDX-License-Identifier: GPL-3.0-or-later */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import {
  blinkId,
  effectId,
  effectList,
} from '../../../src/lights/core/index.ts'

const WLED_0_14: string[] = JSON.parse(
  readFileSync(
    new URL('../../../src/wled/effects-0.14.0.json', import.meta.url),
    'utf8'
  )
)

describe('effects', () => {
  it('finds Candle Multi at 102 on WLED 0.14.0', () => {
    expect(effectId(WLED_0_14, 'Candle Multi')).toBe(102)
    expect(blinkId(WLED_0_14)).toBe(1)
  })

  it('falls back to Solid and to Blink’s usual number', () => {
    expect(effectId(WLED_0_14, 'Nothing like it')).toBe(0)
    expect(blinkId([])).toBe(1)
  })

  it('lists the effects without the reserved places', () => {
    const list = effectList(WLED_0_14)
    expect(list).toContainEqual({ id: 102, name: 'Candle Multi' })
    expect(list.some(({ name }) => name === 'RSVD' || name === '-')).toBe(false)
  })
})
