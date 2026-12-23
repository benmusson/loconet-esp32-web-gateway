/* SPDX-License-Identifier: GPL-3.0-or-later */
import { gatewayQuery } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

/**
 * The WLED controllers the gateway finds on the network, searched for only when asked, which takes about 2 s.
 */
export default function useControllerSearch() {
  return useQuery({
    ...gatewayQuery('discoverLights'),
    enabled: false,
    gcTime: 0,
  })
}
