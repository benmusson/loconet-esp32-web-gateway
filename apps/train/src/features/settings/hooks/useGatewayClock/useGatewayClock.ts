/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { GatewayClock } from '@loconet-web-gateway/api'
import { type ResourceState, useResource } from '@loconet-web-gateway/ui'
import { useEffect } from 'react'

import { clockResource } from '../../../../store'

const REFRESH_MS = 20_000

/**
 * The gateway's clock and how it is set, read again every 20 seconds while shown.
 */
export default function useGatewayClock(): ResourceState<GatewayClock> {
  useEffect(() => {
    clockResource.reload()
    const timer = setInterval(clockResource.reload, REFRESH_MS)
    return () => clearInterval(timer)
  }, [])
  return useResource(clockResource)
}
