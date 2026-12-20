import { describe, expect, it } from 'vitest'

import { train, trainConfig } from '../../../../common/test/fixtures'
import describeStatus from '../../../src/utils/describeStatus'

const config = trainConfig()

describe('describeStatus', () => {
  it('names the next zone and the next station while running', () => {
    expect(
      describeStatus(train({ state: 'running', zone: 1, next_zone: 2 }), config)
    ).toEqual({
      headline: 'On the way to Church',
      detail: null,
      nextStop: 'Market',
      tone: 'moving',
    })
  })
  it('does not put "the" before zone names', () => {
    const named = trainConfig()
    named.zones[1] = { ...named.zones[1], name: 'Zone 2' }
    expect(
      describeStatus(train({ state: 'running', zone: 1, next_zone: 2 }), named)
        .headline
    ).toBe('On the way to Zone 2')
  })
  it('names the station while arriving and waiting', () => {
    expect(
      describeStatus(train({ state: 'approaching', zone: 4 }), config).headline
    ).toBe('Arriving at Market')
    expect(
      describeStatus(train({ state: 'dwelling', zone: 1 }), config)
    ).toMatchObject({ headline: 'Waiting at Station', tone: 'waiting' })
  })
  it('says where it will park while finishing', () => {
    expect(
      describeStatus(
        train({ state: 'running', zone: 2, finishing: true }),
        config
      ).headline
    ).toBe('Heading to Market to park')
  })
  it('gives the gateway’s reason for a stall as the detail', () => {
    expect(
      describeStatus(
        train({
          state: 'stalled',
          zone: 3,
          message: 'Stopped: no movement for 30 s after Bridge',
        }),
        config
      )
    ).toEqual({
      headline: 'The train has stopped',
      detail: 'No movement for 30 s after Bridge',
      nextStop: null,
      tone: 'problem',
    })
  })
  it('has a headline for a stall without a message', () => {
    expect(describeStatus(train({ state: 'stalled' }), config).headline).toBe(
      'The train has stopped'
    )
  })
  it('says when the show starts while waiting for it', () => {
    const waiting = train({
      state: 'stopped',
      time: '16:30',
      show: { scheduled: true, active: false },
    })
    expect(describeStatus(waiting, config).headline).toBe(
      'Show starts at 17:00'
    )
    expect(describeStatus({ ...waiting, time: '21:30' }, config).headline).toBe(
      'Show starts tomorrow at 17:00'
    )
  })
  it('says where the train is parked', () => {
    expect(
      describeStatus(train({ state: 'stopped', zone: 4 }), config).headline
    ).toBe('Parked at Market')
    expect(
      describeStatus(train({ state: 'stopped', zone: 2 }), config)
    ).toMatchObject({
      headline: 'Ready for the show',
      tone: 'idle',
    })
  })
  it('reports manual driving and finding the train', () => {
    expect(
      describeStatus(
        train({ state: 'running', mode: 'manual', speed: 20 }),
        config
      )
    ).toMatchObject({ headline: 'Driving by hand', nextStop: null })
    expect(describeStatus(train({ state: 'locating' }), config).headline).toBe(
      'Finding the train'
    )
  })
  it('passes other messages on as detail', () => {
    expect(
      describeStatus(
        train({ state: 'starting', message: 'Acquiring loco 2' }),
        config
      ).detail
    ).toBe('Acquiring loco 2')
  })
})
