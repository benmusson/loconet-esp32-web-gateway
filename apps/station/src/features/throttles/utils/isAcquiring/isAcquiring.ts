/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Throttle } from '@loconet-web-gateway/api'

/**
 * Whether the throttle is still being acquired.
 * @param state The throttle's state.
 */
export default function isAcquiring(state: Throttle['state']): boolean {
  return state === 'requesting' || state === 'claiming'
}
