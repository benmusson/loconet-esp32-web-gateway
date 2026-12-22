/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { ActionRow, List } from '@loconet-web-gateway/ui'
import { useRef, useState } from 'react'

import RowIcon from '../../../../components/RowIcon'
import downloadBackup from '../../../backup/utils/downloadBackup'
import readBackup, { type BackupResult } from '../../../backup/utils/readBackup'
import RestoreSheet from '../RestoreSheet'

export interface BackupGroupProps {
  saved: TrainConfig
  onRestored: (config: TrainConfig) => void
}

/**
 * Keeping the settings safe: download a backup of the saved settings, or pick one to restore,
 * which asks first.
 */
export default function BackupGroup({ saved, onRestored }: BackupGroupProps) {
  const [backup, setBackup] = useState<BackupResult | null>(null)
  const [restored, setRestored] = useState(false)
  const [asking, setAsking] = useState(false)
  const file = useRef<HTMLInputElement>(null)

  const pick = async (file: File | undefined) => {
    if (!file) return
    const result = readBackup(await file.text())
    setRestored(false)
    setBackup(result)
    setAsking(result.config !== null)
  }

  return (
    <>
      <List
        header="Backup"
        footer="A backup keeps the saved places, stations, timetable and schedule for next year."
      >
        <ActionRow
          leading={<RowIcon name="download" />}
          label="Download a backup"
          onClick={() => downloadBackup(saved)}
        />
        <ActionRow
          leading={<RowIcon name="upload" />}
          label="Restore from a backup"
          detail={restored ? 'Settings restored.' : undefined}
          error={backup?.error ?? undefined}
          onClick={() => file.current?.click()}
        />
      </List>
      <input
        ref={file}
        className="visually-hidden"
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
        onRestored={(config) => {
          setAsking(false)
          setRestored(true)
          onRestored(config)
        }}
      />
    </>
  )
}
