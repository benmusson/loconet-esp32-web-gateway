import { useStore } from '@esp32-web/ui'

import { type GatewayState, gatewayStore } from '../../store'

/**
 * The part of the gateway state that `select` picks; the component re-renders when it changes.
 * @param select Returns a part of the state as stored, not a new object.
 */
export default function useGateway<Selected>(
  select: (state: GatewayState) => Selected
): Selected {
  return useStore(gatewayStore, select)
}
