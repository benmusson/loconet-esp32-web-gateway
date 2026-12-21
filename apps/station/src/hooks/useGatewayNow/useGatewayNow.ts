/* SPDX-License-Identifier: GPL-3.0-or-later */

import { gatewayNow } from '@loconet-web-gateway/common'
import { useNow } from '@loconet-web-gateway/ui'

import useGateway from '../useGateway'

/**
 * The gateway's current time in ms since it started, updated every second, or null before the
 * first snapshot. Use it to show how long ago something happened.
 */
export default function useGatewayNow(): number | null {
  const clockOffset = useGateway((state) => state.clockOffset)
  return gatewayNow(clockOffset, useNow(1_000))
}
