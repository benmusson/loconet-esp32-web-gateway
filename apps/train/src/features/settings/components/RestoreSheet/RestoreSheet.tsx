/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Button } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'

import SheetPrompt from '../../../../components/SheetPrompt'
import { restoreBackup } from '../../../../store'
import type { BackupResult } from '../../../backup/utils/readBackup'

export interface RestoreSheetProps {
  open: boolean
  backup: BackupResult | null
  onClose: () => void
  onRestored: () => void
}

/**
 * Shows what is in a backup and asks before it replaces the settings in use: the train's, and the village and its
 * lights when the backup has them.
 */
export default function RestoreSheet({
  open,
  backup,
  onClose,
  onRestored,
}: RestoreSheetProps) {
  const restore = useMutation({
    mutationFn: restoreBackup,
    onSuccess: onRestored,
  })
  const config = backup?.config ?? null
  const buildings = backup?.village?.buildings.length ?? null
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
            disabled={restore.isPending || !config}
            onClick={() =>
              backup?.config &&
              restore.mutate({
                config: backup.config,
                village: backup.village,
                lights: backup.lights,
              })
            }
          >
            Restore these settings
          </Button>
          <Button variant="ghost" size="lg" block onClick={onClose}>
            Cancel
          </Button>
          <ErrorText error={restore.error} />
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
            {config.train.address}
            {buildings === null
              ? ''
              : `, ${buildings} buildings in the village`}
            {backup?.lights ? ' and its lights' : ''}.
          </p>
          <p>Restoring replaces the settings in use now.</p>
        </>
      )}
    </SheetPrompt>
  )
}
