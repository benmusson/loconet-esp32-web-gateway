/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrainZone } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import jointsTrack from '../../../../../src/features/track/utils/jointsTrack'
import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import { overlaps } from '../../../../../src/features/village/utils/mapBox'
import { boxOnGround } from '../../../../../src/features/village/utils/onGround'
import placeZones from '../../../../../src/features/village/utils/placeZones'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'

const ellipse = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2
  return { x: 400 + Math.cos(angle) * 330, y: 190 + Math.sin(angle) * 110 }
})
const sensors = Array.from({ length: 12 }, (_, index) => index + 1)
const zones: TrainZone[] = sensors.map((sensor, index) => ({
  name:
    index === 0 || index === 2 ? `Station ${index + 1}` : `Section ${sensor}`,
  sensor,
  station: index === 0 || index === 2,
  approach_speed: 20,
  stop_delay_s: 3,
  timeout_s: 30,
}))
const learned = sensors.map((sensor, index) => ({
  sensor,
  start:
    Math.round(((index * 0.9) / 12 + 0.7) * TRACK_FRACTION) % TRACK_FRACTION,
}))
const geometry = {
  ...trackGeometry(jointsTrack(loopThrough(ellipse))),
  zones: learned,
}
const MOST_FROM_TRACK = 130

describe('placeZones', () => {
  it('keeps the scenery of twelve learned zones on the ground and near its zone', () => {
    const placed = placeZones(zones, geometry, 1, [])
    for (const box of placed.taken) {
      expect(boxOnGround(box, geometry, 0)).toBe(true)
    }
    for (const { span, scenery } of placed.zones) {
      const middle = trackPoint(span.center, geometry)
      const away = Math.hypot(
        scenery.building.x - middle.x,
        scenery.building.y - middle.y
      )
      expect(away).toBeLessThan(MOST_FROM_TRACK)
    }
  })
  it('keeps close stations’ boards off each other as they grow', () => {
    const placed = placeZones(zones, geometry, 1, [])
    const [first, second] = placed.zones.filter(({ zone }) => zone.station)
    const box = (layout: typeof first) => ({
      ...layout.scenery.plaque,
      halfWidth: layout.label.width / 2,
      halfHeight: layout.label.height / 2,
    })
    expect(overlaps(box(first), box(second))).toBe(false)
    expect(first.room).toBeGreaterThanOrEqual(1)
    expect(second.room).toBeGreaterThanOrEqual(1)
  })
})
