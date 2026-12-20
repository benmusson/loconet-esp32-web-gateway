import type { TrainConfig } from '@loconet-gateway/api'

import { BACKUP_KIND } from '../backupFile'
import validateConfig from '../validateConfig'

export type BackupResult =
  | { config: TrainConfig; saved: string | null; error: null }
  | { config: null; saved: null; error: string }

function failure(error: string): BackupResult {
  return { config: null, saved: null, error }
}

function looksLikeConfig(value: unknown): value is TrainConfig {
  const config = value as Partial<TrainConfig> | null
  return (
    typeof config === 'object' &&
    config !== null &&
    Array.isArray(config.zones) &&
    Array.isArray(config.functions) &&
    typeof config.schedule === 'object' &&
    typeof config.address === 'number'
  )
}

/**
 * The configuration in a settings backup file, checked before it is restored.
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
  if (file?.kind !== BACKUP_KIND || !looksLikeConfig(file.config)) {
    return failure('This file is not a Christmas Train settings backup.')
  }
  if (Object.keys(validateConfig(file.config)).length > 0) {
    return failure('This backup has settings the train cannot use.')
  }
  const saved = typeof file.saved === 'string' ? file.saved : null
  return { config: file.config, saved, error: null }
}
