/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { formatDuration } from '@loconet-web-gateway/common'
import { GlassPanel, hashFor, Icon } from '@loconet-web-gateway/ui'

import useOfflineFor from '../../hooks/useOfflineFor'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'

export interface HomeNoticesProps {
  config: TrainConfig
  setupSkipped: boolean
}

/**
 * Slim notes under the status, only when they matter: that the live connection is down and for
 * how long, or that the train has not been set up yet.
 */
export default function HomeNotices({
  config,
  setupSkipped,
}: HomeNoticesProps) {
  const connection = useTrain((state) => state.connection)
  const offlineFor = useOfflineFor(connection)
  const saved = useSettings().data?.saved ?? true
  const setUp = saved || !setupSkipped || config.guest_mode
  if (offlineFor === null && setUp) return null
  return (
    <div className="home-notices">
      {offlineFor !== null && (
        <GlassPanel className="home-notice" data-tone="warning" role="status">
          <Icon name="cloud" size={18} />
          <span>
            Not connected for {formatDuration(offlineFor)}. Trying again.
          </span>
        </GlassPanel>
      )}
      {!setUp && (
        <GlassPanel className="home-notice">
          <Icon name="listChecks" size={18} />
          <span>The train is not set up yet.</span>
          <a className="home-notice-action" href={hashFor('setup')}>
            Set up
          </a>
        </GlassPanel>
      )}
    </div>
  )
}
