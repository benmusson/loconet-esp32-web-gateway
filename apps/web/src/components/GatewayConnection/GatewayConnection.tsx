import { useWebSocket, webSocketUrl } from '@esp32-web/ui'

import { gatewayStore } from '../../store'
import parseMessage from '../../utils/parseMessage'

const eventsUrl = webSocketUrl('/api/events', location)

function receive(data: string) {
  const message = parseMessage(data)
  if (message) {
    gatewayStore.dispatch({ type: 'message', message, receivedAt: Date.now() })
  }
}

/**
 * Keeps the event WebSocket open and feeds every message into the gateway store.
 */
export default function GatewayConnection() {
  useWebSocket({
    url: eventsUrl,
    onMessage: receive,
    onStateChange: (state) =>
      gatewayStore.dispatch({ type: 'connection', state }),
  })
  return null
}
