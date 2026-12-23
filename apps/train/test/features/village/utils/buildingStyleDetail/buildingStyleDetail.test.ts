/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingStyleDetail from '../../../../../src/features/village/utils/buildingStyleDetail'

describe('buildingStyleDetail', () => {
  it('gives the style beside a name, and nothing when the name is the style’s', () => {
    expect(buildingStyleDetail({ name: 'Crowntree Inn', style: 'inn' })).toBe(
      'Inn'
    )
    expect(buildingStyleDetail({ name: ' ', style: 'tower' })).toBeUndefined()
  })
})
