/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import readStoredDraft from '../../../src/utils/readStoredDraft'

describe('readStoredDraft', () => {
  it('reads a stored draft back', () => {
    const config = trainConfig()
    config.train.speed_limit = 33
    expect(readStoredDraft(JSON.stringify(config))).toEqual(config)
  })
  it('ignores a draft kept in an older shape', () => {
    const { train, ...rest } = trainConfig()
    const older = { ...rest, ...train, hours: { open: '17:00' } }
    expect(readStoredDraft(JSON.stringify(older))).toBeNull()
  })
  it('ignores nothing, broken text and other values', () => {
    expect(readStoredDraft(null)).toBeNull()
    expect(readStoredDraft('{oops')).toBeNull()
    expect(readStoredDraft('{"zones": 3}')).toBeNull()
  })
})
