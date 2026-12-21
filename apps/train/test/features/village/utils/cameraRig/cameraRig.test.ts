/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import cameraRig from '../../../../../src/features/village/utils/cameraRig'
import mapCamera from '../../../../../src/features/village/utils/mapCamera'

const focus = { x: 0, y: 50, width: 800, height: 300 }
const phone = { width: 393, height: 852 }
const phoneInsets = { top: 280, right: 8, bottom: 240, left: 8 }

describe('cameraRig', () => {
  it('moves in close when the whole layout fits only small', () => {
    const view = mapCamera(phone, phoneInsets, focus)
    const rig = cameraRig(phone, phoneInsets, focus, view)
    expect(rig).not.toBeNull()
    expect(rig?.zoom).toBeGreaterThan(1.3)
    expect(rig?.screenWidth).toBe(phone.width)
    expect((rig?.zoom ?? 0) * (rig?.scale ?? 0)).toBeCloseTo(0.95)
  })
  it('stays fitted when the layout already reads well', () => {
    const tablet = { width: 1194, height: 834 }
    const insets = { top: 40, right: 40, bottom: 140, left: 420 }
    const view = mapCamera(tablet, insets, focus)
    expect(cameraRig(tablet, insets, focus, view)).toBeNull()
  })
  it('pans only as far as the ends of the layout', () => {
    const view = mapCamera(phone, phoneInsets, focus)
    const rig = cameraRig(phone, phoneInsets, focus, view)
    if (!rig) throw new Error('no rig')
    const screen = (x: number) => (x - view.x) * rig.scale * rig.zoom
    expect(rig.highestX + screen(focus.x)).toBeCloseTo(phoneInsets.left)
    expect(rig.lowestX + screen(focus.x + focus.width)).toBeCloseTo(
      phone.width - phoneInsets.right
    )
  })
})
