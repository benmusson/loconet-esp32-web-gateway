/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  clampCamera,
  MOST_SCALE,
  startCamera,
  toWorld,
  zoomAround,
} from '../../../../../src/features/village/utils/editorCamera'

const phone = { width: 375, height: 700 }

describe('editorCamera', () => {
  it('opens close enough for the snow to fill most of the height', () => {
    const camera = startCamera(phone)
    expect(camera.scale).toBeCloseTo((700 * 0.85) / 290)
    expect(toWorld(camera, { x: 187.5, y: 350 }).x).toBeCloseTo(400)
  })
  it('zooms round a point that stays under the fingers', () => {
    const world = { x: 300, y: 120 }
    const camera = zoomAround(world, { x: 100, y: 200 }, 3)
    expect(toWorld(camera, { x: 100, y: 200 })).toEqual(world)
  })
  it('keeps the camera between the whole width and the closest view, inside the drawing', () => {
    expect(clampCamera({ x: 0, y: 0, scale: 0.1 }, phone).scale).toBeCloseTo(
      375 / 800
    )
    expect(clampCamera({ x: 0, y: 0, scale: 99 }, phone).scale).toBe(MOST_SCALE)
    expect(clampCamera({ x: 50, y: 0, scale: 2 }, phone).x).toBe(0)
    expect(clampCamera({ x: -5000, y: 0, scale: 2 }, phone).x).toBe(375 - 1600)
  })
})
