/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { List, Row } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import RowIcon from '../../components/RowIcon'
import downloadBackup from '../../features/season/utils/downloadBackup'
import readBackup, {
  type BackupResult,
} from '../../features/season/utils/readBackup'
import RestoreSheet from './RestoreSheet'

export interface BackupGroupProps {
  config: TrainConfig
  onBackedUp: () => void
}

/**
 * Keeping the settings safe: download a backup, or pick one to restore, which asks first.
 */
export default function BackupGroup({ config, onBackedUp }: BackupGroupProps) {
  const [backup, setBackup] = useState<BackupResult | null>(null)
  const [restored, setRestored] = useState(false)
  const [asking, setAsking] = useState(false)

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
        footer="A backup keeps the places, stations, timetable and hours for next year."
      >
        <Row
          leading={<RowIcon name="download" />}
          label="Download a backup"
          onClick={() => {
            downloadBackup(config)
            onBackedUp()
          }}
        />
        <Row
          leading={<RowIcon name="upload" />}
          label="Restore from a backup"
          detail={restored ? 'Settings restored.' : undefined}
          error={backup?.error ?? undefined}
          field
        >
          <input
            className="visually-hidden"
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              pick(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </Row>
      </List>
      <RestoreSheet
        open={asking}
        backup={backup}
        onClose={() => setAsking(false)}
        onRestored={() => {
          setAsking(false)
          setRestored(true)
        }}
      />
    </>
  )
}
