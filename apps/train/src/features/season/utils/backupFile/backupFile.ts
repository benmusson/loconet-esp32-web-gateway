/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

export const BACKUP_KIND = 'christmas-train-settings'

export interface BackupFile {
  name: string
  text: string
}

/**
 * A settings backup to download and keep for next year: the configuration in a small JSON
 * wrapper, named after the date.
 * @param config The configuration to keep.
 * @param date When the backup is made.
 */
export default function backupFile(
  config: TrainConfig,
  date: Date
): BackupFile {
  const day = date.toISOString().slice(0, 10)
  const text = JSON.stringify(
    { kind: BACKUP_KIND, version: 3, saved: day, config },
    null,
    2
  )
  return { name: `christmas-train-${day}.json`, text }
}
