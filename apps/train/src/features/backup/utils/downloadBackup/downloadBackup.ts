/* SPDX-License-Identifier: GPL-3.0-or-later */
import { saveFile } from '@loconet-web-gateway/ui'

import backupFile, { type BackupContents } from '../backupFile'

/**
 * Save a backup of the settings on this phone, as a file named after today.
 * @param contents What to keep.
 */
export default function downloadBackup(contents: BackupContents): void {
  const file = backupFile(contents, new Date())
  saveFile(file.name, file.text, 'application/json')
}
