/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, useAsyncAction } from '@loconet-web-gateway/ui'

import SheetPrompt from '../../components/SheetPrompt'
import type { BackupResult } from '../../features/season/utils/readBackup'
import { saveSettings } from '../../store'

export interface RestoreSheetProps {
  open: boolean
  backup: BackupResult | null
  onClose: () => void
  onRestored: () => void
}

/**
 * Shows what is in a backup and asks before it replaces the settings in use.
 */
export default function RestoreSheet({
  open,
  backup,
  onClose,
  onRestored,
}: RestoreSheetProps) {
  const { busy, error, run } = useAsyncAction()
  const config = backup?.config ?? null
  const stations = config?.zones.filter((zone) => zone.station).length ?? 0

  return (
    <SheetPrompt
      open={open && config !== null}
      title="Restore this backup?"
      onClose={onClose}
      actions={
        <>
          <Button
            variant="primary"
            size="lg"
            block
            disabled={busy || !config}
            onClick={() =>
              config &&
              run(async () => {
                await saveSettings(config)
                onRestored()
              })
            }
          >
            Restore these settings
          </Button>
          <Button variant="ghost" size="lg" block onClick={onClose}>
            Cancel
          </Button>
          <ErrorText error={error} />
        </>
      }
    >
      {config && (
        <>
          <p>
            {backup?.saved ? `Saved ${backup.saved}. ` : ''}
            {config.zones.length} places (
            {config.zones.map((zone) => zone.name).join(', ')}), {stations}{' '}
            {stations === 1 ? 'station' : 'stations'}, train{' '}
            {config.train.address}.
          </p>
          <p>Restoring replaces the settings in use now.</p>
        </>
      )}
    </SheetPrompt>
  )
}
