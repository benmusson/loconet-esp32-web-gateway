/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import classNames from '../../../src/utils/classNames'

describe('classNames', () => {
  it('joins the names that are set', () => {
    expect(classNames('a', false, null, undefined, '', 'b')).toBe('a b')
  })
  it('returns an empty string for no names', () => {
    expect(classNames()).toBe('')
  })
})
