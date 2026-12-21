/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import statusFace from '../../../../../src/features/status/utils/statusFace'
import { trip } from '../../../../trip'

const config = trainConfig()

describe('statusFace', () => {
  it('names the next stop once, with where the train is beneath', () => {
    expect(
      statusFace(
        train({ state: 'running', zone: 3, timetable: [trip()] }),
        config
      )
    ).toEqual({
      label: 'Next stop',
      place: 'Westbury',
      detail: 'Passing Bridge',
      tone: 'moving',
      countdown: false,
    })
  })
  it('says the last stop once while finishing', () => {
    const face = statusFace(
      train({
        state: 'running',
        zone: 3,
        finishing: true,
        timetable: [trip()],
      }),
      config
    )
    expect(face.label).toBe('Last stop')
    expect(face.place).toBe('Westbury')
    expect(face.detail).toBe('Passing Bridge')
  })
  it('counts down while boarding, naming the next stop', () => {
    expect(
      statusFace(
        train({
          state: 'boarding',
          zone: 2,
          timetable: [trip({ departs_in_ms: 9_000 })],
        }),
        config
      )
    ).toMatchObject({
      label: 'Boarding at',
      place: 'Eastgate',
      detail: 'Next stop Westbury',
      countdown: true,
    })
  })
  it('says when the schedule starts the train', () => {
    expect(
      statusFace(
        train({
          zone: 2,
          schedule: {
            enabled: true,
            active: false,
            starts: { day: 'friday', time: '17:00' },
            stops: null,
          },
          time: '10:00',
        }),
        config,
        'on',
        'en-US'
      )
    ).toMatchObject({
      label: 'All tucked in at',
      place: 'Eastgate',
      detail: 'Starts at 5:00 pm',
      tone: 'idle',
    })
  })
  it('names the station a stalled train did not reach', () => {
    expect(
      statusFace(
        train({ state: 'stalled', zone: 3, next_zone: 4, problem: 'stalled' }),
        config
      )
    ).toMatchObject({
      label: 'Stopped short of',
      place: 'Westbury',
      tone: 'problem',
    })
  })
  it('puts track power first', () => {
    expect(statusFace(train({ zone: 2 }), config, 'off')).toMatchObject({
      label: 'Needs a hand',
      place: 'Track power is off',
      tone: 'problem',
    })
  })
  it('says when someone drives by hand', () => {
    expect(
      statusFace(train({ mode: 'manual', state: 'running', zone: 5 }), config)
    ).toMatchObject({ label: 'Driving by hand', place: 'Mill' })
  })
  it('is ready for the first train before it is found', () => {
    expect(statusFace(train(), config, 'on', 'en-US')).toMatchObject({
      label: 'Ready for',
      place: 'The first train',
    })
  })
  it('names the station it is arriving at, not the zone it is in', () => {
    expect(
      statusFace(
        train({
          state: 'arriving',
          zone: 3,
          finishing: true,
          timetable: [trip()],
        }),
        config
      )
    ).toMatchObject({ label: 'Arriving at', place: 'Westbury' })
  })
})
