/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ActionRow } from '@loconet-web-gateway/ui'
import { useRef, useState } from 'react'

import RowIcon from '../../../../components/RowIcon'
import useLightsSettings from '../../../../hooks/useLightsSettings'
import useSettings from '../../../../hooks/useSettings'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import downloadBackup from '../../../backup/utils/downloadBackup'
import readBackup, { type BackupResult } from '../../../backup/utils/readBackup'
import RestoreSheet from '../RestoreSheet'

/**
 * The two backup rows: download a backup of the saved train settings, village and lights, or pick one to restore,
 * which asks first. A restore drops any change still waiting to save.
 */
export default function BackupRows({ onRestored }: { onRestored: () => void }) {
  const train = useSettings().data?.config
  const village = useVillageSettings().data
  const lights = useLightsSettings().data
  const [backup, setBackup] = useState<BackupResult | null>(null)
  const [restored, setRestored] = useState(false)
  const [asking, setAsking] = useState(false)
  const file = useRef<HTMLInputElement>(null)

  const pick = async (picked: File | undefined) => {
    if (!picked) return
    const result = readBackup(await picked.text())
    setRestored(false)
    setBackup(result)
    setAsking(result.config !== null)
  }

  return (
    <>
      <ActionRow
        leading={<RowIcon name="download" />}
        label="Download a backup"
        disabled={!train}
        onClick={() =>
          train &&
          downloadBackup({
            config: train,
            village: village?.saved ? village.config : null,
            lights: lights?.saved ? lights.config : null,
          })
        }
      />
      <ActionRow
        leading={<RowIcon name="upload" />}
        label="Restore from a backup"
        detail={restored ? 'Settings restored.' : undefined}
        error={backup?.error ?? undefined}
        onClick={() => file.current?.click()}
      />
      <li className="visually-hidden">
        <input
          ref={file}
          type="file"
          accept=".json,application/json"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            pick(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <RestoreSheet
          open={asking}
          backup={backup}
          onClose={() => setAsking(false)}
          onRestored={() => {
            setAsking(false)
            setRestored(true)
            onRestored()
          }}
        />
      </li>
    </>
  )
}
