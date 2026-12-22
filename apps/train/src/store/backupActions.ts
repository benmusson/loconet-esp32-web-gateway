/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { BackupContents } from '../features/backup/utils/backupFile'
import { saveLightsSettings } from './lightsActions'
import { saveSettings } from './trainActions'
import { saveVillage } from './villageActions'

/**
 * Put a backup's settings back on the gateway: the train settings, then the village and its lights when the backup
 * has them.
 * @param contents What the backup holds.
 */
export async function restoreBackup({
  config,
  village,
  lights,
}: BackupContents) {
  await saveSettings(config)
  if (village) await saveVillage(village)
  if (lights) await saveLightsSettings(lights)
}
