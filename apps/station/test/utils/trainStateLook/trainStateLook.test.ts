/* SPDX-License-Identifier: GPL-3.0-or-later */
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
  it('names the timetable states', () => {
    expect(trainStateLook('arriving').label).toBe('Arriving')
    expect(trainStateLook('boarding')).toEqual({
      label: 'Boarding',
      tone: 'warning',
    })
  })
  it('says Power off while track power is off', () => {
    expect(trainStateLook('running', 'off')).toEqual({
      label: 'Power off',
      tone: 'danger',
    })
  })
})
