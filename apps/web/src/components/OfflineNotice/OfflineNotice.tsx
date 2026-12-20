import { Alert } from '@esp32-web/ui'

import useGateway from '../../hooks/useGateway'

/**
 * A warning while the live connection is down, since the page may then show old state.
 */
export default function OfflineNotice() {
  const connection = useGateway((state) => state.connection)
  const synced = useGateway((state) => state.snapshots > 0)
  if (connection !== 'closed') return null
  return (
    <Alert tone="warning" title="Not connected to the gateway">
      {synced
        ? 'Trying again every 2 seconds. What you see may be out of date.'
        : 'Trying again every 2 seconds.'}
    </Alert>
  )
}
