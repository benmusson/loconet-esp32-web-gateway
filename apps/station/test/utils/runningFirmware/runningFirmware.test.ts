/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { status } from '../../../../common/test/fixtures'
import runningFirmware from '../../../src/utils/runningFirmware'

describe('runningFirmware', () => {
  it('takes the version and partition from the status', () => {
    expect(runningFirmware(status())).toEqual({
      version: '1.0.0',
      partition: 'ota_0',
    })
  })
})
