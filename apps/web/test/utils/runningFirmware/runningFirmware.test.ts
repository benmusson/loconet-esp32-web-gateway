import { describe, expect, it } from 'vitest'
import runningFirmware from '../../../src/utils/runningFirmware'
import { status } from '../../fixtures'

describe('runningFirmware', () => {
  it('takes the version and partition from the status', () => {
    expect(runningFirmware(status())).toEqual({
      version: '1.0.0',
      partition: 'ota_0',
    })
  })
})
