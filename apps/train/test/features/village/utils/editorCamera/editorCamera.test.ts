/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  clampCamera,
  FARTHEST_VIEW,
  fitCamera,
  MOST_SCALE,
  startCamera,
  toWorld,
  zoomAround,
  zoomBy,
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
  it('keeps the camera between a view well past the plan and the closest view', () => {
    expect(clampCamera({ x: 0, y: 0, scale: 0.01 }, phone).scale).toBeCloseTo(
      375 / 800 / FARTHEST_VIEW
    )
    expect(clampCamera({ x: 0, y: 0, scale: 99 }, phone).scale).toBe(MOST_SCALE)
  })
  it('keeps some of the plan in view however far it pans', () => {
    expect(clampCamera({ x: 5000, y: 0, scale: 2 }, phone).x).toBeCloseTo(
      375 * 0.75
    )
    expect(clampCamera({ x: -5000, y: 0, scale: 2 }, phone).x).toBeCloseTo(
      375 * 0.25 - 1600
    )
  })
  it('fits the whole plan and zooms round a spot', () => {
    const fitted = fitCamera(phone)
    expect(fitted.scale).toBeCloseTo((375 / 800) * 0.94)
    const closer = zoomBy(fitted, { x: 100, y: 300 }, 2, phone)
    expect(closer.scale).toBeCloseTo(fitted.scale * 2)
    expect(toWorld(closer, { x: 100, y: 300 }).x).toBeCloseTo(
      toWorld(fitted, { x: 100, y: 300 }).x
    )
  })
})
