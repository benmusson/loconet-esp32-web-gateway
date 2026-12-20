import { describe, expect, it } from 'vitest'
import { train, trainConfig } from '../../../../common/test/fixtures'
import describeStatus from '../../../src/utils/describeStatus'

const config = trainConfig()

function headline(
  overrides: Parameters<typeof train>[0],
  power?: 'on' | 'off'
) {
  return describeStatus(train(overrides), config, power, 'en-GB').headline
}

describe('describeStatus', () => {
  it('says where the train is and its next stop while running', () => {
    expect(
      describeStatus(
        train({ state: 'running', zone: 2, next_zone: 3 }),
        config,
        'on',
        'en-GB'
      )
    ).toMatchObject({
      headline: 'Passing Church',
      nextStop: 'Market',
      nextStopZone: 4,
      tone: 'moving',
    })
  })
  it('says it is leaving a station', () => {
    expect(headline({ state: 'running', zone: 1, next_zone: 2 })).toBe(
      'Leaving Station'
    )
  })
  it('does not put "the" before zone names', () => {
    const named = trainConfig()
    named.zones[1] = { ...named.zones[1], name: 'Zone 2' }
    expect(
      describeStatus(train({ state: 'running', zone: 2 }), named).headline
    ).toBe('Passing Zone 2')
  })
  it('names the station while arriving, with it as the next stop', () => {
    expect(
      describeStatus(train({ state: 'approaching', zone: 4 }), config)
    ).toMatchObject({
      headline: 'Arriving at Market',
      detail: 'Stopping for passengers',
      nextStopZone: 4,
    })
  })
  it('names the station and the stop after it while waiting', () => {
    expect(
      describeStatus(train({ state: 'dwelling', zone: 1 }), config)
    ).toMatchObject({
      headline: 'Waiting at Station',
      nextStop: 'Market',
      tone: 'waiting',
    })
  })
  it('says where it will park while finishing', () => {
    expect(headline({ state: 'running', zone: 2, finishing: true })).toBe(
      'Heading to Market to park'
    )
  })
  it('explains a stall with the zone the train did not reach', () => {
    expect(
      describeStatus(train({ state: 'stalled', zone: 3, next_zone: 4 }), config)
    ).toMatchObject({
      headline: "The train hasn't reached Market",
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
      describeStatus(train({ state: 'running', zone: 2 }), config, 'unknown')
        .headline
    ).toBe('Passing Church')
  })
  it('says when the show starts while waiting for it', () => {
    const waiting = {
      state: 'stopped' as const,
      time: '16:30',
      show: { scheduled: true, active: false },
    }
    expect(headline(waiting)).toBe('Show starts at 17:00')
    expect(headline({ ...waiting, time: '21:30' })).toBe(
      'Show starts tomorrow at 17:00'
    )
  })
  it('says where the train is parked', () => {
    expect(headline({ state: 'stopped', zone: 4 })).toBe(
      'All tucked in at Market'
    )
    expect(
      headline({
        state: 'stopped',
        zone: 4,
        show: { scheduled: true, active: true },
      })
    ).toBe('Parked at Market')
    expect(headline({ state: 'stopped', zone: 2 })).toBe('Stopped near Church')
    expect(headline({ state: 'stopped' })).toBe('Ready for the show')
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
  it('says the power went off mid show, and when it is back', () => {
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
