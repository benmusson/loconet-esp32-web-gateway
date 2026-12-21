/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import problemLook from '../../../../../src/features/train/utils/problemLook'

const context = {
  from: 'Bridge',
  to: 'Toy Shop',
  stalledFor: 42_000,
  address: 2,
  powerOn: false,
}

describe('problemLook', () => {
  it('blames power, not a sensor, when power went off', () => {
    const look = problemLook('power_off', context)
    expect(look.title).toBe('Stopped because track power went off')
    expect(look).toMatchObject({ checkSensor: false, turnOn: true })
  })
  it('only offers Restart once power is back', () => {
    const look = problemLook('power_off', { ...context, powerOn: true })
    expect(look.title).toBe('Power is back. Restart the train.')
    expect(look).toMatchObject({ turnOn: false, restart: true })
  })
  it('points at the sensor only for a stall', () => {
    const look = problemLook('stalled', context)
    expect(look.title).toBe('Stalled between Bridge and Toy Shop for 42 s')
    expect(look.checkSensor).toBe(true)
    expect(problemLook('not_found', context).checkSensor).toBe(false)
  })
  it('names the loco when control is lost', () => {
    expect(problemLook('taken_over', context).title).toBe(
      'Another throttle took over loco 2'
    )
  })
})
