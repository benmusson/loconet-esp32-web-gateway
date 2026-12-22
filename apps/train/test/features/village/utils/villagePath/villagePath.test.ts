/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import villagePath from '../../../../../src/features/village/utils/villagePath'

describe('villagePath', () => {
  it('opens the editor, on one building when given', () => {
    expect(villagePath()).toBe('/settings/village/arrange')
    expect(villagePath(4)).toBe('/settings/village/arrange?building=4')
  })
})
