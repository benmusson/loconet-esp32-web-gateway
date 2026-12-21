/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Alert, type ConnectionState } from '@loconet-web-gateway/ui'

export interface OfflineNoticeProps {
  connection: ConnectionState
  synced: boolean
}

/**
 * A warning while the live connection is down, since the page may then show old state.
 */
export default function OfflineNotice({
  connection,
  synced,
}: OfflineNoticeProps) {
  if (connection !== 'closed') return null
  return (
    <Alert tone="warning" title="Not connected to the gateway">
      {synced
        ? 'Trying again every 2 seconds. What you see may be out of date.'
        : 'Trying again every 2 seconds.'}
    </Alert>
  )
}
