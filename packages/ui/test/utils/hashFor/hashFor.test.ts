/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import hashFor from '../../../src/utils/hashFor'
import routeFromHash from '../../../src/utils/routeFromHash'

describe('hashFor', () => {
  it('builds links that routeFromHash reads back', () => {
    expect(hashFor('monitor')).toBe('#/monitor')
    expect(routeFromHash(hashFor('monitor'), ['monitor'], 'monitor')).toBe(
      'monitor'
    )
  })
})
