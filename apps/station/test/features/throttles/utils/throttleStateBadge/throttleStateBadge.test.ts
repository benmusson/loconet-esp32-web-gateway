/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import throttleStateBadge from '../../../../../src/features/throttles/utils/throttleStateBadge'

describe('throttleStateBadge', () => {
  it('labels driving throttles in success tone and failures in danger tone', () => {
    expect(throttleStateBadge('in_use')).toEqual({
      label: 'Driving',
      tone: 'success',
    })
    expect(throttleStateBadge('failed').tone).toBe('danger')
  })
})
