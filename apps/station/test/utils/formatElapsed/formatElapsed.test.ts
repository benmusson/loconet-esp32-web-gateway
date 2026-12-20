import { describe, expect, it } from 'vitest'
import formatElapsed from '../../../src/utils/formatElapsed'

describe('formatElapsed', () => {
  it('writes the two largest units', () => {
    expect(formatElapsed(59_400)).toBe('59 s')
    expect(formatElapsed(70_000)).toBe('1 min 10 s')
    expect(formatElapsed(1_291_000)).toBe('21 min 31 s')
    expect(formatElapsed(7_500_000)).toBe('2 h 5 min')
    expect(formatElapsed(273_600_000)).toBe('3 d 4 h')
  })
  it('leaves out a zero second unit', () => {
    expect(formatElapsed(120_000)).toBe('2 min')
  })
})
