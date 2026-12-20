import { describe, expect, it } from 'vitest'

import formatDuration from '../../../src/utils/formatDuration'

describe('formatDuration', () => {
  it('shows the two largest units', () => {
    expect(formatDuration(12_000)).toBe('12s')
    expect(formatDuration(250_000)).toBe('4m 10s')
    expect(formatDuration(7_500_000)).toBe('2h 5m')
    expect(formatDuration(273_600_000)).toBe('3d 4h')
  })
})
