import { describe, expect, it } from 'vitest'

import { train, trainConfig } from '../../../../common/test/fixtures'
import describeStatus from '../../../src/utils/describeStatus'

const config = trainConfig()

describe('describeStatus', () => {
  it('names the next zone while running', () => {
    expect(
      describeStatus(train({ state: 'running', zone: 1, next_zone: 2 }), config)
    ).toEqual({
      headline: 'Running, heading to the Church',
      detail: null,
      tone: 'moving',
    })
  })
  it('names the station while arriving and waiting', () => {
    expect(
      describeStatus(train({ state: 'approaching', zone: 4 }), config).headline
    ).toBe('Arriving at the Market')
    expect(
      describeStatus(train({ state: 'dwelling', zone: 1 }), config)
    ).toMatchObject({ headline: 'Waiting at the Station', tone: 'waiting' })
  })
  it('uses the gateway message for a stall', () => {
    expect(
      describeStatus(
        train({
          state: 'stalled',
          zone: 3,
          message: "Stopped: the train didn't reach the Bridge in time",
        }),
        config
      )
    ).toEqual({
      headline: "Stopped: the train didn't reach the Bridge in time",
      detail: null,
      tone: 'problem',
    })
  })
  it('explains a stall without a message from the zone timeout', () => {
    expect(
      describeStatus(train({ state: 'stalled', zone: 3 }), config).headline
    ).toBe('Stopped: no movement for 30 s after the Bridge')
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
  it('says stopped when no show is waiting', () => {
    expect(describeStatus(train(), config)).toMatchObject({
      headline: 'Stopped',
      tone: 'idle',
    })
  })
  it('reports manual driving and finding the train', () => {
    expect(
      describeStatus(train({ state: 'running', mode: 'manual' }), config)
        .headline
    ).toBe('Driving by hand')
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
