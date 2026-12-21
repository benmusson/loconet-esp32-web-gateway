/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect } from 'react'

import useGateway from '../../../../hooks/useGateway'
import {
  networkResource,
  openApiResource,
  trainSettingsResource,
} from '../../../../store'

/**
 * Fetch the data the Layout, Train, System and API pages show once the gateway is connected, so
 * those pages render complete on their first visit. Network and train settings are fetched again
 * after every reconnect, since a reconnect can follow a restart with new settings.
 */
export default function usePrefetch(): void {
  const snapshots = useGateway((state) => state.snapshots)
  useEffect(() => {
    if (snapshots === 0) return
    if (snapshots === 1) {
      networkResource.load()
      trainSettingsResource.load()
    } else {
      networkResource.reload()
      trainSettingsResource.reload()
    }
    openApiResource.load()
  }, [snapshots])
}
