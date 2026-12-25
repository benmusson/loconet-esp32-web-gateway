/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageStyle } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import { STYLE_ORDER } from '../../../../../src/features/village/utils/villageStyles'

describe('STYLE_ORDER', () => {
  it('lists every style in the schema’s order', () => {
    expect(STYLE_ORDER).toEqual(
      VillageStyle.anyOf.map((literal) => literal.const)
    )
  })
})
