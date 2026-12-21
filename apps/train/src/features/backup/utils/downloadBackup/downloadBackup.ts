/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { saveFile } from '@loconet-web-gateway/ui'

import backupFile from '../backupFile'

/**
 * Save a backup of the settings as a file named with today's date.
 * @param config The settings in use.
 */
export default function downloadBackup(config: TrainConfig): void {
  const file = backupFile(config, new Date())
  saveFile(file.name, file.text, 'application/json')
}
