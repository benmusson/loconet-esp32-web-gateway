/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatDuration } from '@loconet-web-gateway/common'
import { GlassPanel, Icon } from '@loconet-web-gateway/ui'
import { Link } from 'react-router'

import useOfflineFor from '../../hooks/useOfflineFor'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'

export interface HomeNoticesProps {
  setupSkipped: boolean
}

/**
 * Slim notes under the status, only when they matter: that the live connection is down and for
 * how long, or that the train has not been set up yet.
 */
export default function HomeNotices({ setupSkipped }: HomeNoticesProps) {
  const connection = useTrain((state) => state.connection)
  const offlineFor = useOfflineFor(connection)
  const saved = useSettings().data?.saved ?? true
  const setUp = saved || !setupSkipped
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
          <Link className="home-notice-action" to="/setup">
            Set up
          </Link>
        </GlassPanel>
      )}
    </div>
  )
}
