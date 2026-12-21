/* SPDX-License-Identifier: GPL-3.0-or-later */
import { timeQuery } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

const REFRESH_MS = 20_000

/**
 * The gateway's clock and its settings, fetched on first use and every 20 seconds while shown.
 */
export default function useGatewayClock() {
  return useQuery({ ...timeQuery, refetchInterval: REFRESH_MS })
}
