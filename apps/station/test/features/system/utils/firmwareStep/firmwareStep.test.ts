/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import firmwareStep from '../../../../../src/features/system/utils/firmwareStep'

const before = { version: '1.0.0', partition: 'ota_0' }

describe('firmwareStep', () => {
  it('shows no steps before an update', () => {
    expect(firmwareStep({ phase: 'idle' })).toBeNull()
  })
  it('follows the upload and restart', () => {
    expect(firmwareStep({ phase: 'uploading', progress: 0.5 })).toEqual({
      index: 0,
      state: 'active',
    })
    expect(
      firmwareStep({ phase: 'restarting', before, snapshots: 1, overdue: true })
    ).toEqual({ index: 1, state: 'failed' })
  })
  it('ends with every step done, or the check failed', () => {
    expect(
      firmwareStep({ phase: 'done', before, outcome: 'installed' })
    ).toEqual({ index: 3, state: 'done' })
    expect(
      firmwareStep({ phase: 'done', before, outcome: 'rolled_back' })
    ).toEqual({ index: 2, state: 'failed' })
  })
})
