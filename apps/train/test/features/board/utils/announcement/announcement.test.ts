/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import announcement from '../../../../../src/features/board/utils/announcement'
import { trip } from '../../../../trip'

const config = trainConfig()

function say(overrides: Parameters<typeof train>[0]) {
  return announcement(train(overrides), config)
}

describe('announcement', () => {
  it('announces boarding', () => {
    expect(
      say({ state: 'boarding', timetable: [trip({ pace: 'express' })] })
    ).toBe('The express to Westbury is now boarding')
  })
  it('announces an arrival', () => {
    expect(say({ state: 'arriving', timetable: [trip()] })).toBe(
      'The train now arriving is from Eastgate'
    )
  })
  it('says what is special about the trip under way', () => {
    expect(say({ state: 'running', timetable: [trip({ laps: 1 })] })).toBe(
      'Calling at Westbury, after a turn round the village'
    )
    expect(
      say({ state: 'running', timetable: [trip({ direction: 'reverse' })] })
    ).toBe('Calling at Westbury, running in reverse')
  })
  it('announces the last train', () => {
    expect(
      say({ state: 'running', finishing: true, timetable: [trip()] })
    ).toBe('This is the last train tonight')
  })
  it('is quiet without a timetable', () => {
    expect(say({ state: 'stopped' })).toBeNull()
    expect(say({ mode: 'manual', state: 'running' })).toBeNull()
  })
})
