/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import villageEditorBars from '../../../../../src/features/village/utils/villageEditorBars'

describe('villageEditorBars', () => {
  it('covers the safe area at the bottom and the sheet at each height', () => {
    expect(villageEditorBars({ top: 47, bottom: 34 }, 700)).toEqual({
      top: 0,
      bottom: 34,
      sheet: [334, 420, 630],
    })
  })
})
