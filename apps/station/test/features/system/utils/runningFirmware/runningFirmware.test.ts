/* SPDX-License-Identifier: GPL-3.0-or-later */
import { status } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import runningFirmware from '../../../../../src/features/system/utils/runningFirmware'

describe('runningFirmware', () => {
  it('takes the version and partition from the status', () => {
    expect(runningFirmware(status())).toEqual({
      version: '1.0.0',
      partition: 'ota_0',
    })
  })
})
