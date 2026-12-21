/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import isSameConfig from '../../../../../src/features/settings/utils/isSameConfig'

describe('isSameConfig', () => {
  it('is true for equal settings and false after a change', () => {
    expect(isSameConfig(trainConfig(), trainConfig())).toBe(true)
    expect(isSameConfig(trainConfig(), trainConfig({ speed_limit: 41 }))).toBe(
      false
    )
  })
})
