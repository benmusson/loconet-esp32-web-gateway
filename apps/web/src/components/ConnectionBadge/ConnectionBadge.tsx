import { Badge } from '@esp32-web/ui'

import useGateway from '../../hooks/useGateway'

/**
 * Whether the live connection to the gateway is up.
 */
export default function ConnectionBadge() {
  const connection = useGateway((state) => state.connection)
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
