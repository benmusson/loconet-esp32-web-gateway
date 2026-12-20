import { useResource } from '@esp32-web/ui'
import type { Throttle } from '@loconet-gateway/api'

import { trainSettingsResource } from '../../store'
import liveThrottle from '../../utils/liveThrottle'
import useGateway from '../useGateway'

/**
 * The throttle with the train's live speed and functions when it is the train's loco and the train
 * is driving it.
 * @param throttle The throttle as the store has it.
 */
export default function useLiveThrottle(throttle: Throttle): Throttle {
  const train = useGateway((state) => state.train)
  const address = useResource(trainSettingsResource).data?.config.address
  return liveThrottle(throttle, train, address ?? null)
}
