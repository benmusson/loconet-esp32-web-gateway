import { describe, expect, it } from 'vitest'

import { train } from '../../../../common/test/fixtures'
import isMoving from '../../../src/utils/isMoving'

describe('isMoving', () => {
  it('is true while driving in the show', () => {
    expect(isMoving(train({ state: 'running' }))).toBe(true)
    expect(isMoving(train({ state: 'approaching' }))).toBe(true)
  })
  it('is false while waiting, stopped or stalled', () => {
    expect(isMoving(train({ state: 'dwelling' }))).toBe(false)
    expect(isMoving(train({ state: 'stopped' }))).toBe(false)
    expect(isMoving(train({ state: 'stalled', speed: 30 }))).toBe(false)
  })
  it('follows the speed when driven by hand', () => {
    expect(
      isMoving(train({ mode: 'manual', state: 'running', speed: 20 }))
    ).toBe(true)
    expect(
      isMoving(train({ mode: 'manual', state: 'stopped', speed: 0 }))
    ).toBe(false)
  })
})
