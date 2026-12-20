import { describe, expect, it } from 'vitest'
import formatShowTime from '../../../src/utils/formatShowTime'

describe('formatShowTime', () => {
  it('uses a 12-hour clock in the US, leaving out whole minutes', () => {
    expect(formatShowTime('17:00', 'en-US')).toBe('5 pm')
    expect(formatShowTime('17:30', 'en-US')).toBe('5:30 pm')
  })
  it('uses a 24-hour clock in the UK', () => {
    expect(formatShowTime('17:00', 'en-GB')).toBe('17:00')
  })
})
