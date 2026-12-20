import { describe, expect, it } from 'vitest'
import tripVerdict from '../../../src/utils/tripVerdict'

describe('tripVerdict', () => {
  it('calls a trip a fifth over the average slow', () => {
    expect(tripVerdict(19_000, 10_000)).toEqual({
      kind: 'slow',
      difference: 9_000,
    })
  })
  it('calls a much quicker trip fast', () => {
    expect(tripVerdict(7_000, 10_000).kind).toBe('fast')
  })
  it('calls small differences steady', () => {
    expect(tripVerdict(11_500, 10_000)).toEqual({ kind: 'steady' })
    expect(tripVerdict(2_800, 2_000)).toEqual({ kind: 'steady' })
  })
})
