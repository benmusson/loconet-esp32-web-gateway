/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingName from '../../../../../src/features/village/utils/buildingName'

describe('buildingName', () => {
  it('uses the name, or the style’s when there is none', () => {
    expect(buildingName({ name: ' Crowntree Inn ', style: 'inn' })).toBe(
      'Crowntree Inn'
    )
    expect(buildingName({ name: ' ', style: 'tower' })).toBe('Clock tower')
  })
})
