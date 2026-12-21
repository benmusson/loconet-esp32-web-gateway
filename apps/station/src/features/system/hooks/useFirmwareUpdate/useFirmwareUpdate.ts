/* SPDX-License-Identifier: GPL-3.0-or-later */

import { uploadFirmware } from '@loconet-web-gateway/common'
import { errorMessage } from '@loconet-web-gateway/ui'
import { useCallback, useEffect, useState } from 'react'

import useGateway from '../../../../hooks/useGateway'
import { gatewayStore } from '../../../../store'
import firmwareOutcome, {
  type FirmwareOutcome,
} from '../../utils/firmwareOutcome'
import runningFirmware, {
  type RunningFirmware,
} from '../../utils/runningFirmware'

const RESTART_TIMEOUT_MS = 90_000

export type FirmwareUpdate =
  | { phase: 'idle' }
  | { phase: 'uploading'; progress: number }
  | { phase: 'failed'; error: string }
  | {
      phase: 'restarting'
      before: RunningFirmware
      snapshots: number
      overdue: boolean
    }
  | { phase: 'done'; before: RunningFirmware; outcome: FirmwareOutcome }

/**
 * Upload firmware and follow the gateway through its restart: after it reconnects, the reported
 * partition and OTA state tell whether the new image is verifying, installed or rolled back.
 */
export default function useFirmwareUpdate() {
  const [update, setUpdate] = useState<FirmwareUpdate>({ phase: 'idle' })
  const snapshots = useGateway((state) => state.snapshots)
  const status = useGateway((state) => state.status)

  const install = useCallback(async (file: File) => {
    const { status: current, snapshots: count } = gatewayStore.getState()
    if (!current) return
    const before = runningFirmware(current)
    setUpdate({ phase: 'uploading', progress: 0 })
    try {
      await uploadFirmware(file, (progress) =>
        setUpdate({ phase: 'uploading', progress })
      )
      setUpdate({
        phase: 'restarting',
        before,
        snapshots: count,
        overdue: false,
      })
    } catch (error) {
      setUpdate({ phase: 'failed', error: errorMessage(error) })
    }
  }, [])

  useEffect(() => {
    if (update.phase !== 'restarting' || update.overdue) return
    const timer = setTimeout(
      () => setUpdate({ ...update, overdue: true }),
      RESTART_TIMEOUT_MS
    )
    return () => clearTimeout(timer)
  }, [update])

  useEffect(() => {
    if (!status) return
    if (update.phase === 'restarting' && snapshots > update.snapshots) {
      const outcome = firmwareOutcome(update.before, status)
      setUpdate({ phase: 'done', before: update.before, outcome })
    }
    if (update.phase === 'done') {
      const outcome = firmwareOutcome(update.before, status)
      if (outcome !== update.outcome) setUpdate({ ...update, outcome })
    }
  }, [status, snapshots, update])

  return { update, install, reset: () => setUpdate({ phase: 'idle' }) }
}
