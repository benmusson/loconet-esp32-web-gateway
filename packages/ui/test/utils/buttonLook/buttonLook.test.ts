/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buttonLook from '../../../src/utils/buttonLook'

describe('buttonLook', () => {
  it('defaults to a medium outline button', () => {
    expect(buttonLook({ children: 'Save' })).toEqual({
      'data-variant': 'outline',
      'data-size': 'md',
      'data-icon-only': undefined,
      'data-block': undefined,
    })
  })
  it('marks icon-only and full-width buttons', () => {
    expect(buttonLook({ icon: 'plus', block: true })).toMatchObject({
      'data-icon-only': true,
      'data-block': true,
    })
  })
})
