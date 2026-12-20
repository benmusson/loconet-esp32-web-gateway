import { useEffect } from 'react'

import { networkResource, openApiResource } from '../../store'
import useGateway from '../useGateway'

/**
 * Fetch the data the System and API pages show once the gateway is connected, so those pages
 * render complete on their first visit. Network settings are fetched again after every reconnect,
 * since a reconnect can follow a restart with new settings.
 */
export default function usePrefetch(): void {
  const snapshots = useGateway((state) => state.snapshots)
  useEffect(() => {
    if (snapshots === 0) return
    if (snapshots === 1) networkResource.load()
    else networkResource.reload()
    openApiResource.load()
  }, [snapshots])
}
