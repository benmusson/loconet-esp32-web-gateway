import { describe, expect, it } from 'vitest'

import runningPace, { paceSpeed } from '../../../src/utils/runningPace'

describe('runningPace', () => {
  it('turns a pace into a share of the top speed', () => {
    expect(paceSpeed('slow', 100)).toBe(35)
    expect(paceSpeed('medium', 100)).toBe(55)
    expect(paceSpeed('fast', 100)).toBe(75)
    expect(paceSpeed('slow', 1)).toBe(1)
  })
  it('names the closest pace for a speed', () => {
    expect(runningPace(30, 100)).toBe('slow')
    expect(runningPace(50, 100)).toBe('medium')
    expect(runningPace(90, 100)).toBe('fast')
  })
})
