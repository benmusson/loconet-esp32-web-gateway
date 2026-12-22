/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import learnedPreview from '../../../../../src/features/track/utils/learnedPreview'
import loopThrough from '../../../../../src/features/track/utils/loopThrough'

const joints = loopThrough([
  { x: 200, y: 100 },
  { x: 500, y: 100 },
  { x: 500, y: 280 },
  { x: 200, y: 280 },
])
const loop = {
  zones: [],
  lengths: [0.25, 0.75],
  lead: 0,
  problems: [],
}

describe('learnedPreview', () => {
  it('lays zones from where the train started the way the loop was drawn', () => {
    const layout = learnedPreview({ ...loop, zones: [] }, joints, {
      fraction: 0.1,
      reverse: false,
    })
    expect(layout.joints).toEqual(joints)
    expect(layout.zones).toEqual([])
  })
  it('turns the loop round when the train went the other way', () => {
    const zones = [
      {
        name: 'A',
        sensor: 1,
        station: false,
        approach_speed: 1,
        stop_delay_s: 1,
        timeout_s: 5,
      },
      {
        name: 'B',
        sensor: 2,
        station: false,
        approach_speed: 1,
        stop_delay_s: 1,
        timeout_s: 5,
      },
    ]
    const layout = learnedPreview({ ...loop, zones }, joints, {
      fraction: 0.1,
      reverse: true,
    })
    expect(layout.joints[1].x).toBe(200)
    expect(layout.zones).toEqual([
      { sensor: 1, start: 9000 },
      { sensor: 2, start: 1500 },
    ])
    expect(layout.shown).toEqual([
      { sensor: 1, start: 1000 },
      { sensor: 2, start: 8500 },
    ])
  })
  it('starts the first zone as far on as the lap says', () => {
    const zones = [
      {
        name: 'A',
        sensor: 1,
        station: false,
        approach_speed: 1,
        stop_delay_s: 1,
        timeout_s: 5,
      },
    ]
    const layout = learnedPreview(
      { ...loop, zones, lengths: [1], lead: 0.2 },
      joints,
      {
        fraction: 0.9,
        reverse: false,
      }
    )
    expect(layout.zones).toEqual([{ sensor: 1, start: 1000 }])
  })
})
