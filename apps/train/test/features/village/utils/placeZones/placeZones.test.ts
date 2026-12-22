/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrainZone } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import chainPieces from '../../../../../src/features/track/utils/chainPieces'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'
import clearOfTrack from '../../../../../src/features/village/utils/clearOfTrack'
import { overlaps } from '../../../../../src/features/village/utils/mapBox'
import { boxOnGround } from '../../../../../src/features/village/utils/onGround'
import placeZones from '../../../../../src/features/village/utils/placeZones'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'

const ellipse = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2
  const heading =
    (Math.atan2(Math.cos(angle) * 110, -Math.sin(angle) * 330) * 180) / Math.PI
  return {
    x: Math.round(400 + Math.cos(angle) * 330),
    y: Math.round(190 + Math.sin(angle) * 110),
    heading: Math.round((heading + 360) % 360),
  }
})

const flexThrough = (points: typeof ellipse) => ({
  start: points[0],
  segments: points.map((_, index) => {
    const from = points[index]
    const to = points[(index + 1) % points.length]
    const reach = Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 3)
    return {
      ...straightPiece(0),
      kind: 'flex' as const,
      ...to,
      start_handle: reach,
      end_handle: reach,
    }
  }),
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
  ...trackGeometry({ pieces: chainPieces(flexThrough(ellipse)), zones: [] }),
  zones: learned,
}
const MOST_FROM_TRACK = 130

function builtOval() {
  const half = Array.from({ length: 6 }, () => curvePiece(55, 30))
  const run = Array.from({ length: 4 }, () => straightPiece(40))
  const pieces = chainPieces({
    start: { x: 330, y: 290, heading: 0 },
    segments: [...run, ...half, ...run, ...half],
  })
  return trackGeometry({ pieces, zones: [] })
}

describe('placeZones', () => {
  it('keeps zone names and buildings off a loop just built', () => {
    const built = builtOval()
    const placed = placeZones(trainConfig().zones, built, 1, [])
    for (const { scenery } of placed.zones) {
      const [label, building] = scenery.taken
      expect(clearOfTrack(label, built, 8)).toBe(true)
      expect(clearOfTrack(building, built, 8)).toBe(true)
    }
  })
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
