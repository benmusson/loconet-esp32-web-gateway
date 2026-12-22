/* SPDX-License-Identifier: GPL-3.0-or-later */
import { gateway } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

const SEARCH_KEY = ['gateway', 'lights', 'discover'] as const

/**
 * The WLED controllers the gateway finds on the network, searched for only when asked, which takes about 2 s.
 */
export default function useControllerSearch() {
  return useQuery({
    queryKey: SEARCH_KEY,
    queryFn: () => gateway.discoverLights(),
    enabled: false,
    gcTime: 0,
  })
}
