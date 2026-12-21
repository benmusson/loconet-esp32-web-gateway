/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import describeStatus from '../../../src/utils/describeStatus'
import { trip } from '../../trip'

const config = trainConfig()

function headline(
  overrides: Parameters<typeof train>[0],
  power?: 'on' | 'off'
) {
  return describeStatus(train(overrides), config, power).headline
}

const WAITING = {
  enabled: true,
  active: false,
  starts: { day: 'friday' as const, time: '17:00' },
  stops: null,
}

describe('describeStatus', () => {
  it('says where the train is and the station it stops at next', () => {
    expect(
      describeStatus(
        train({ state: 'running', zone: 3, timetable: [trip()] }),
        config
      )
    ).toMatchObject({
      headline: 'Passing Bridge',
      nextStop: 'Westbury',
      nextStopZone: 4,
      tone: 'moving',
    })
  })
  it('says it is leaving the station the trip left from', () => {
    expect(headline({ state: 'running', zone: 2, timetable: [trip()] })).toBe(
      'Leaving Eastgate'
    )
    expect(
      headline({ state: 'running', zone: 4, timetable: [trip({ laps: 1 })] })
    ).toBe('Passing Westbury')
  })
  it('names the station while arriving', () => {
    expect(
      describeStatus(
        train({ state: 'arriving', zone: 3, timetable: [trip()] }),
        config
      )
    ).toMatchObject({
      headline: 'Arriving at Westbury',
      detail: 'Slowing for the platform',
      nextStopZone: 4,
    })
  })
  it('names the station while boarding', () => {
    expect(
      describeStatus(train({ state: 'boarding', zone: 2 }), config)
    ).toMatchObject({
      headline: 'Boarding at Eastgate',
      nextStop: null,
      tone: 'waiting',
    })
  })
  it('names the last stop while finishing', () => {
    expect(
      headline({
        state: 'running',
        zone: 5,
        finishing: true,
        timetable: [trip({ to: 2 })],
      })
    ).toBe('Last stop Eastgate')
  })
  it('explains a stall with the zone the train did not reach', () => {
    expect(
      describeStatus(train({ state: 'stalled', zone: 3, next_zone: 4 }), config)
    ).toMatchObject({
      headline: "The train hasn't reached Westbury",
      detail: "Check it's on the rails.",
      tone: 'problem',
      problem: 'stall',
    })
    expect(headline({ state: 'stalled' })).toBe('The train has stopped')
  })
  it('puts track power first', () => {
    expect(
      describeStatus(train({ state: 'running', zone: 2 }), config, 'off')
    ).toMatchObject({ headline: 'Track power is off', problem: 'power' })
    expect(describeStatus(train(), config, 'emergency_stop').headline).toBe(
      'Everything is stopped'
    )
  })
  it('ignores unknown track power', () => {
    expect(
      describeStatus(train({ state: 'running', zone: 3 }), config, 'unknown')
        .headline
    ).toBe('Passing Bridge')
  })
  it('says when the train waits for the schedule', () => {
    expect(headline({ state: 'stopped', schedule: WAITING })).toBe(
      'Waiting for the schedule'
    )
  })
  it('says where the train is resting', () => {
    expect(
      headline({
        state: 'stopped',
        zone: 4,
        schedule: WAITING,
      })
    ).toBe('All tucked in at Westbury')
    expect(headline({ state: 'stopped', zone: 4 })).toBe('Waiting at Westbury')
    expect(headline({ state: 'stopped', zone: 3 })).toBe('Stopped near Bridge')
    expect(headline({ state: 'stopped' })).toBe('Ready for the first train')
  })
  it('words problems itself and drops stale messages', () => {
    const lost = train({ state: 'stalled', problem: 'not_found', message: 'x' })
    expect(describeStatus(lost, config)).toMatchObject({
      headline: "We can't find the train",
      problem: 'help',
    })
    expect(
      describeStatus(train({ message: 'Stopped: old news' }), config).detail
    ).toBeNull()
  })
  it('says the power went off on the way, and when it is back', () => {
    const halted = train({ state: 'stalled', problem: 'power_off' })
    expect(describeStatus(halted, config, 'off')).toMatchObject({
      headline: 'The power went off',
      detail: 'Turn it on, then tap Try again.',
      problem: 'power',
    })
    expect(describeStatus(halted, config, 'on').detail).toBe(
      'It is back on. Tap Try again.'
    )
  })
  it('reports manual driving, starting and finding the train', () => {
    expect(headline({ state: 'running', mode: 'manual', speed: 20 })).toBe(
      'Driving by hand'
    )
    expect(headline({ state: 'starting' })).toBe('All aboard')
    expect(headline({ state: 'locating' })).toBe('Finding the train')
  })
})
