import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import backupFile from '../../../src/utils/backupFile'
import readBackup from '../../../src/utils/readBackup'

describe('readBackup', () => {
  it('reads back a backup', () => {
    const config = trainConfig()
    const { text } = backupFile(config, new Date('2026-01-05T12:00:00Z'))
    expect(readBackup(text)).toEqual({
      config,
      saved: '2026-01-05',
      error: null,
    })
  })
  it('rejects files that are not JSON', () => {
    expect(readBackup('hello').error).toBe(
      'This file is not a settings backup.'
    )
  })
  it('rejects other JSON files', () => {
    expect(readBackup('{"zones": []}').error).toBe(
      'This file is not a Christmas Train settings backup.'
    )
  })
  it('rejects backups with settings that do not validate', () => {
    const config = trainConfig({ cruise_speed: 120, speed_limit: 60 })
    const { text } = backupFile(config, new Date())
    expect(readBackup(text).error).toBe(
      'This backup has settings the train cannot use.'
    )
  })
})
