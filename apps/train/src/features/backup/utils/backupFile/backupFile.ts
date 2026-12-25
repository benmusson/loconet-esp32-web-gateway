/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  LightsConfig,
  TrainConfig,
  VillageConfig,
} from '@loconet-web-gateway/api'

export const BACKUP_KIND = 'christmas-train-settings'

const VERSION = 7

/** What a backup keeps: the train settings, and the village with its track and its lights when the gateway has them. */
export interface BackupContents {
  config: TrainConfig
  village: VillageConfig | null
  lights: LightsConfig | null
}

export interface BackupFile {
  name: string
  text: string
}

/**
 * A settings backup to download and keep for next year: the train settings, the village and its lights in a small
 * JSON wrapper, named after the date.
 * @param contents What to keep.
 * @param date When the backup is made.
 */
export default function backupFile(
  { config, village, lights }: BackupContents,
  date: Date
): BackupFile {
  const day = date.toISOString().slice(0, 10)
  const text = JSON.stringify(
    {
      kind: BACKUP_KIND,
      version: VERSION,
      saved: day,
      config,
      village,
      lights,
    },
    null,
    2
  )
  return { name: `christmas-train-${day}.json`, text }
}
