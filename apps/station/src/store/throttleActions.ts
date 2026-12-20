import { gateway } from '@loconet-gateway/common'
import { gatewayStore } from './gatewayStore'
import { recentLocosStore } from './recentLocos'

/**
 * Ask the gateway for a loco, put the throttle it returns in the store and remember the address.
 * @param address The loco address.
 * @param steal Whether to take the loco from another throttle.
 */
export async function acquire(address: number, steal: boolean) {
  const throttle = await gateway.acquireThrottle({ address, steal })
  gatewayStore.dispatch({ type: 'throttleResponse', throttle })
  recentLocosStore.dispatch(address)
}

/**
 * Release a loco and remove its throttle, also when the gateway no longer knows it.
 * @param address The loco address.
 */
export async function release(address: number) {
  try {
    await gateway.releaseThrottle(address)
  } catch (error) {
    if ((error as { status?: number }).status !== 404) throw error
  }
  const throttle = gatewayStore.getState().throttles[address]
  if (throttle) {
    gatewayStore.dispatch({
      type: 'throttleResponse',
      throttle: { ...throttle, state: 'released' },
    })
  }
}
