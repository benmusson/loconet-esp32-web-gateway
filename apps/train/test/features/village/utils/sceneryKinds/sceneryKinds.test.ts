/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageSceneryKind } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import { SCENERY_ORDER } from '../../../../../src/features/village/utils/sceneryKinds'

describe('SCENERY_ORDER', () => {
  it('lists every kind of scenery in the schema’s order', () => {
    expect(SCENERY_ORDER).toEqual(
      VillageSceneryKind.anyOf.map((literal) => literal.const)
    )
  })
})
