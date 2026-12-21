/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { TOAST_LIMIT, toastsReducer } from '../../src/store/toasts'

describe('toastsReducer', () => {
  it('numbers new toasts and drops dismissed ones', () => {
    const shown = toastsReducer([], {
      type: 'show',
      toast: { message: 'Threw switch 12', tone: 'info' },
    })
    expect(shown).toEqual([{ id: 1, message: 'Threw switch 12', tone: 'info' }])
    expect(toastsReducer(shown, { type: 'dismiss', id: 1 })).toEqual([])
  })
  it(`keeps the newest ${TOAST_LIMIT}`, () => {
    const many = Array.from({ length: 5 }).reduce<
      ReturnType<typeof toastsReducer>
    >(
      (toasts, _, index) =>
        toastsReducer(toasts, {
          type: 'show',
          toast: { message: String(index), tone: 'info' },
        }),
      []
    )
    expect(many.map((toast) => toast.message)).toEqual(['2', '3', '4'])
  })
})
