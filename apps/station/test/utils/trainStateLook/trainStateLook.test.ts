import { describe, expect, it } from 'vitest'
import trainStateLook from '../../../src/utils/trainStateLook'

describe('trainStateLook', () => {
  it('marks a stalled train as a danger', () => {
    expect(trainStateLook('stalled')).toEqual({
      label: 'Stalled',
      tone: 'danger',
    })
  })
  it('marks a moving train as fine', () => {
    expect(trainStateLook('running').tone).toBe('success')
  })
})
