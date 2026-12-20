import { gatewayNow } from '@loconet-gateway/common'
import { useEffect, useState } from 'react'

import useGateway from '../useGateway'

/**
 * The gateway's current time in ms since it started, updated every second, or null before the
 * first snapshot. Use it to show how long ago something happened.
 */
export default function useGatewayNow(): number | null {
  const clockOffset = useGateway((state) => state.clockOffset)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000)
    return () => clearInterval(timer)
  }, [])

  return gatewayNow(clockOffset, now)
}
