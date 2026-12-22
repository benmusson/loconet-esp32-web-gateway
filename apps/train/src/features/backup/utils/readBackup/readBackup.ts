/* SPDX-License-Identifier: GPL-3.0-or-later */
import { LightsConfig } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

import upgradeConfig from '../../../../utils/upgradeConfig'
import upgradeVillage from '../../../../utils/upgradeVillage'
import validateConfig from '../../../../utils/validateConfig'
import { BACKUP_KIND, type BackupContents } from '../backupFile'

export type BackupResult =
  | (BackupContents & { saved: string | null; error: null })
  | { config: null; village: null; lights: null; saved: null; error: string }

function failure(error: string): BackupResult {
  return { config: null, village: null, lights: null, saved: null, error }
}

const checked = <T>(
  schema: Parameters<typeof Value.Check>[0],
  value: unknown
) => (Value.Check(schema, value) ? (value as T) : null)

/**
 * What a backup file holds, ready to restore: its train settings brought up to date and checked, and its village and
 * lights when it has them (older backups don't; a village from before the track gets the default loop), or why it
 * can't be used.
 * @param text The file's text.
 */
export default function readBackup(text: string): BackupResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return failure('This file is not a settings backup.')
  }
  const file = parsed as {
    kind?: unknown
    saved?: unknown
    config?: unknown
    village?: unknown
    lights?: unknown
  }
  const config = file?.kind === BACKUP_KIND ? upgradeConfig(file.config) : null
  if (!config) {
    return failure('This file is not a Christmas Train settings backup.')
  }
  if (Object.keys(validateConfig(config)).length > 0) {
    return failure('This backup has settings the train cannot use.')
  }
  return {
    config,
    village: upgradeVillage(file.village),
    lights: checked<LightsConfig>(LightsConfig, file.lights),
    saved: typeof file.saved === 'string' ? file.saved : null,
    error: null,
  }
}
