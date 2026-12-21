/* SPDX-License-Identifier: GPL-3.0-or-later */
import { status } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import firmwareOutcome from '../../../../../src/features/system/utils/firmwareOutcome'

const before = { version: '1.0.0', partition: 'ota_0' }

describe('firmwareOutcome', () => {
  it('reports a rollback when the old partition runs again', () => {
    expect(firmwareOutcome(before, status({ partition: 'ota_0' }))).toBe(
      'rolled_back'
    )
  })
  it('reports verifying while the new image is on probation', () => {
    expect(
      firmwareOutcome(
        before,
        status({ partition: 'ota_1', ota_state: 'pending_verify' })
      )
    ).toBe('verifying')
  })
  it('reports installed once the new image is valid', () => {
    expect(
      firmwareOutcome(
        before,
        status({ partition: 'ota_1', ota_state: 'valid' })
      )
    ).toBe('installed')
  })
})
