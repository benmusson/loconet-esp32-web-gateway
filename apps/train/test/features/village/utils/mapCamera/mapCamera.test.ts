/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import mapCamera from '../../../../../src/features/village/utils/mapCamera'

const none = { top: 0, right: 0, bottom: 0, left: 0 }

describe('mapCamera', () => {
  it('shows the focus whole when nothing covers the map', () => {
    expect(
      mapCamera({ width: 200, height: 100 }, none, {
        x: 0,
        y: 0,
        width: 200,
        height: 100,
      })
    ).toEqual({ x: 0, y: 0, width: 200, height: 100 })
  })
  it('keeps the shape of the box and widens around a narrow focus', () => {
    const view = mapCamera({ width: 400, height: 400 }, none, {
      x: 0,
      y: 0,
      width: 100,
      height: 200,
    })
    expect(view).toEqual({ x: -50, y: 0, width: 200, height: 200 })
  })
  it('fits the focus between panels and centres it there', () => {
    const view = mapCamera(
      { width: 400, height: 800 },
      { top: 200, right: 0, bottom: 200, left: 0 },
      { x: 0, y: 0, width: 400, height: 400 }
    )
    const scale = 400 / view.width
    expect(scale).toBe(1)
    expect((0 - view.y) * scale).toBe(200)
  })
  it('sets a short focus as high or low in the clear space as asked', () => {
    const box = { width: 400, height: 800 }
    const focus = { x: 0, y: 0, width: 400, height: 100 }
    expect(mapCamera(box, none, focus, 0).y).toBeCloseTo(0)
    expect(mapCamera(box, none, focus, 0.5).y).toBeCloseTo(-350)
    expect(mapCamera(box, none, focus, 1).y).toBeCloseTo(-700)
  })
})
