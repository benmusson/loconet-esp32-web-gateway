/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import upgradeConfig from '../../../../utils/upgradeConfig'
import validateConfig from '../../../../utils/validateConfig'
import { BACKUP_KIND } from '../backupFile'

export type BackupResult =
  | { config: TrainConfig; saved: string | null; error: null }
  | { config: null; saved: null; error: string }

function failure(error: string): BackupResult {
  return { config: null, saved: null, error }
}

/**
 * The configuration in a settings backup file, checked before it is restored. Backups from
 * before the timetable are brought up to date.
 * @param text The file's contents.
 * @returns The configuration and the day it was saved, or an error in words.
 */
export default function readBackup(text: string): BackupResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return failure('This file is not a settings backup.')
  }
  const file = parsed as { kind?: unknown; saved?: unknown; config?: unknown }
  const config = file?.kind === BACKUP_KIND ? upgradeConfig(file.config) : null
  if (!config) {
    return failure('This file is not a Christmas Train settings backup.')
  }
  if (Object.keys(validateConfig(config)).length > 0) {
    return failure('This backup has settings the train cannot use.')
  }
  const saved = typeof file.saved === 'string' ? file.saved : null
  return { config, saved, error: null }
}
