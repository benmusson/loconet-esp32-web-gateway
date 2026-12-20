import { useStore } from '@esp32-web/ui'
import type { GatewayState } from '@loconet-gateway/common'

import { trainStore } from '../../store'

/**
 * The part of the live gateway state that `select` picks; the component re-renders when it
 * changes.
 * @param select Returns a part of the state as stored, not a new object.
 */
export default function useTrain<Selected>(
  select: (state: GatewayState) => Selected
): Selected {
  return useStore(trainStore, select)
}
