/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import backupFile, {
  BACKUP_KIND,
} from '../../../../../src/features/backup/utils/backupFile'

describe('backupFile', () => {
  it('names the file after the day and wraps the settings, village and lights', () => {
    const config = trainConfig()
    const village = {
      buildings: [],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    }
    const file = backupFile(
      { config, village, lights: null },
      new Date('2026-12-20T09:00:00Z')
    )
    expect(file.name).toBe('christmas-train-2026-12-20.json')
    expect(JSON.parse(file.text)).toEqual({
      kind: BACKUP_KIND,
      version: 7,
      saved: '2026-12-20',
      config,
      village,
      lights: null,
    })
  })
})
