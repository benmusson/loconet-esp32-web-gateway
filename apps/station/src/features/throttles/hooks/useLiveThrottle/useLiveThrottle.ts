/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Throttle } from '@loconet-web-gateway/api'
import useGateway from '../../../../hooks/useGateway'
import useTrainConfig from '../../../../hooks/useTrainConfig'
import liveThrottle from '../../utils/liveThrottle'

/**
 * The throttle with the train's live speed and functions when it is the train's loco and the train
 * is driving it.
 * @param throttle The throttle as the store has it.
 */
export default function useLiveThrottle(throttle: Throttle): Throttle {
  const train = useGateway((state) => state.train)
  const address = useTrainConfig()?.train.address
  return liveThrottle(throttle, train, address ?? null)
}
