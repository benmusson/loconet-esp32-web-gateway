/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Badge, type ConnectionState } from '@loconet-web-gateway/ui'

/**
 * Whether the live connection to the gateway is up.
 */
export default function ConnectionBadge({
  connection,
}: {
  connection: ConnectionState
}) {
  if (connection === 'open') {
    return (
      <Badge tone="success" dot>
        Live
      </Badge>
    )
  }
  return (
    <Badge tone="warning" dot>
      {connection === 'connecting' ? 'Connecting' : 'Offline'}
    </Badge>
  )
}
