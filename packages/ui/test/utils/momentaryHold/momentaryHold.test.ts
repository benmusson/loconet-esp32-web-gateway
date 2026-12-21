/* SPDX-License-Identifier: GPL-3.0-or-later */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import momentaryHold, {
  MAX_HOLD_MS,
  MIN_HOLD_MS,
} from '../../../src/utils/momentaryHold'

describe('momentaryHold', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('is on while held and off when let go', () => {
    const changes: boolean[] = []
    const hold = momentaryHold((on) => changes.push(on))
    hold.press()
    vi.advanceTimersByTime(MIN_HOLD_MS + 200)
    hold.release()
    expect(changes).toEqual([true, false])
  })

  it('keeps a quick tap on long enough for the sound', () => {
    const changes: boolean[] = []
    const hold = momentaryHold((on) => changes.push(on))
    hold.press()
    vi.advanceTimersByTime(100)
    hold.release()
    expect(changes).toEqual([true])
    vi.advanceTimersByTime(MIN_HOLD_MS - 101)
    expect(changes).toEqual([true])
    vi.advanceTimersByTime(1)
    expect(changes).toEqual([true, false])
  })

  it('lets go by itself after the longest hold', () => {
    const changes: boolean[] = []
    const hold = momentaryHold((on) => changes.push(on))
    hold.press()
    vi.advanceTimersByTime(MAX_HOLD_MS)
    expect(changes).toEqual([true, false])
    hold.release()
    expect(changes).toEqual([true, false])
  })

  it('tells each change once', () => {
    const changes: boolean[] = []
    const hold = momentaryHold((on) => changes.push(on))
    hold.press()
    hold.press()
    vi.advanceTimersByTime(MIN_HOLD_MS)
    hold.release()
    hold.release()
    expect(changes).toEqual([true, false])
  })
})
