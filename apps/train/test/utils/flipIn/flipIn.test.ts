/* SPDX-License-Identifier: GPL-3.0-or-later */
import { afterEach, describe, expect, it, vi } from 'vitest'

import flipIn from '../../../src/utils/flipIn'

const tile = () => ({ animate: vi.fn() }) as unknown as HTMLElement

const prefersLessMotion = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches }))

describe('flipIn', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('flips a tile as it appears', () => {
    prefersLessMotion(false)
    const appearing = tile()
    flipIn(appearing)
    expect(appearing.animate).toHaveBeenCalledOnce()
  })
  it('leaves the tile still with less motion', () => {
    prefersLessMotion(true)
    const appearing = tile()
    flipIn(appearing)
    expect(appearing.animate).not.toHaveBeenCalled()
  })
  it('ignores a tile going away', () => {
    prefersLessMotion(false)
    expect(() => flipIn(null)).not.toThrow()
  })
})
