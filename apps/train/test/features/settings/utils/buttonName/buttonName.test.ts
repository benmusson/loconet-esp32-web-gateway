/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buttonName from '../../../../../src/features/settings/utils/buttonName'

describe('buttonName', () => {
  it('uses the label, or the number without one', () => {
    expect(buttonName({ label: 'Horn' }, 1)).toBe('Horn')
    expect(buttonName({ label: '' }, 1)).toBe('Button 1')
  })
})
