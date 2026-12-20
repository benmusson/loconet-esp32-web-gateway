import { describe, expect, it } from 'vitest'
import paceLabel from '../../../src/utils/paceLabel'

describe('paceLabel', () => {
  it('labels every pace', () => {
    expect(paceLabel('leisurely')).toBe('Leisurely')
    expect(paceLabel('regular')).toBe('Regular')
    expect(paceLabel('express')).toBe('Express')
  })
})
