/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { applyWledUpdate, createWledState } from '../../src/wled/state.ts'

describe('the stand-in board’s state', () => {
  it('starts with one segment over every LED', () => {
    const state = createWledState(224)
    expect(state.seg).toHaveLength(1)
    expect(state.seg[0]).toMatchObject({ id: 0, start: 0, stop: 224, len: 224 })
  })

  it('redefines, adds and deletes segments by id', () => {
    const state = createWledState(224)
    applyWledUpdate(
      state,
      {
        seg: [
          { id: 0, start: 0, stop: 7, on: false },
          { id: 1, start: 7, stop: 14, col: [[1, 2, 3]], fx: 102 },
          { id: 5, start: 20, stop: 27 },
        ],
      },
      224
    )
    expect(state.seg).toHaveLength(2)
    expect(state.seg[0]).toMatchObject({ stop: 7, len: 7, on: false })
    expect(state.seg[1]).toMatchObject({
      fx: 102,
      col: [
        [1, 2, 3, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
    })
    applyWledUpdate(
      state,
      {
        seg: [
          { id: 1, stop: 0 },
          { id: 0, stop: 0 },
        ],
      },
      224
    )
    expect(state.seg).toHaveLength(1)
  })

  it('keeps the top-level switch, brightness and fade', () => {
    const state = createWledState(224)
    applyWledUpdate(state, { on: false, bri: 40, tt: 10 }, 224)
    expect(state).toMatchObject({ on: false, bri: 40, transition: 10 })
  })
})
