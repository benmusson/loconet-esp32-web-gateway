/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import {
  Alert,
  Button,
  Field,
  Input,
  useAsyncAction,
} from '@loconet-web-gateway/ui'
import { useState } from 'react'
import readBackup, {
  type BackupResult,
} from '../../features/season/utils/readBackup'
import { saveSettings } from '../../store'

/**
 * Pick a backup file, see what is in it, and restore it.
 */
export default function BackupRestore() {
  const [backup, setBackup] = useState<BackupResult | null>(null)
  const [restored, setRestored] = useState(false)
  const { busy, error, run } = useAsyncAction()
  const config = backup?.config ?? null

  const pick = async (file: File | undefined) => {
    setRestored(false)
    setBackup(file ? readBackup(await file.text()) : null)
  }

  return (
    <div className="season-restore">
      <Field label="Backup file">
        <Input
          type="file"
          accept=".json,application/json"
          onChange={(event) => pick(event.target.files?.[0])}
        />
      </Field>
      {backup?.error && <Alert tone="danger" title={backup.error} />}
      {config && !restored && (
        <Alert
          title={backup?.saved ? `Backup from ${backup.saved}` : 'Backup ready'}
          actions={
            <Button
              variant="primary"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await saveSettings(config)
                  setRestored(true)
                })
              }
            >
              Restore these settings
            </Button>
          }
        >
          {config.zones.length} zones (
          {config.zones.map((zone) => zone.name).join(', ')}),{' '}
          {config.zones.filter((zone) => zone.station).length} stations, train{' '}
          {config.address}. Restoring replaces the settings in use now.
        </Alert>
      )}
      {restored && <Alert tone="success" title="Settings restored" />}
      <ErrorText error={error} />
    </div>
  )
}
