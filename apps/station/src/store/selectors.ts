/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { GatewayState } from '@loconet-web-gateway/common'

/**
 * How many sensors report on.
 * @param state The gateway state.
 */
export function sensorsOnCount(state: GatewayState): number {
  return Object.values(state.sensors).filter((sensor) => sensor.state === 'on')
    .length
}

/**
 * How many locos this gateway has a throttle for.
 * @param state The gateway state.
 */
export function throttleCount(state: GatewayState): number {
  return Object.keys(state.throttles).length
}
