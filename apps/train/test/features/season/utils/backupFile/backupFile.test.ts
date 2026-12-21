/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import backupFile, {
  BACKUP_KIND,
} from '../../../../../src/features/season/utils/backupFile'

describe('backupFile', () => {
  it('names the file after the day and wraps the configuration', () => {
    const config = trainConfig()
    const file = backupFile(config, new Date('2026-12-20T09:00:00Z'))
    expect(file.name).toBe('christmas-train-2026-12-20.json')
    expect(JSON.parse(file.text)).toEqual({
      kind: BACKUP_KIND,
      version: 4,
      saved: '2026-12-20',
      config,
    })
  })
})
