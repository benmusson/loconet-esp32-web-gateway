/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'

import { FUNCTION_COUNT } from './train/core/index.ts'

/**
 * A throttle the gateway holds, standing still with every function off unless told otherwise.
 * @param address The loco address.
 * @param slot The command station slot it drives.
 * @param state How it is moving, and anything else that differs.
 */
export const heldThrottle = (
  address: number,
  slot: number | null,
  state: Partial<Throttle> = {}
): Throttle => ({
  address,
  state: 'in_use',
  error: null,
  slot,
  speed: 0,
  emergency_stop: false,
  direction: 'forward',
  functions: Array.from({ length: FUNCTION_COUNT }, () => false),
  speed_steps: '128',
  ...state,
})
