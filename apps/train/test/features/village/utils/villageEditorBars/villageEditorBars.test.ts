/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import villageEditorBars from '../../../../../src/features/village/utils/villageEditorBars'

describe('villageEditorBars', () => {
  it('covers the safe areas, the bars and the sheet at both heights', () => {
    expect(villageEditorBars({ top: 47, bottom: 34 }, 812)).toEqual({
      top: 143,
      bottom: 110,
      sheet: [334, 487, 731],
    })
  })
})
