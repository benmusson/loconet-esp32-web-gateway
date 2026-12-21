/* SPDX-License-Identifier: GPL-3.0-or-later */
import { OfflineNotice } from '@loconet-web-gateway/common'
import { NavBar } from '@loconet-web-gateway/ui'

import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import DriveScreen from './DriveScreen'
import './drive.css'

/**
 * Driving the train yourself, pushed in from home: the village with the train going round, and
 * a control stand under it like a real train's.
 */
export default function DrivePage() {
  const train = useTrain((state) => state.train)
  const config = useSettings().data?.config
  const connection = useTrain((state) => state.connection)
  return (
    <div className="drive-page">
      <NavBar title="Drive" back={{ label: 'Home', href: '/' }} />
      <div className="drive-offline">
        <OfflineNotice connection={connection} synced={Boolean(train)} />
      </div>
      {train && config && <DriveScreen train={train} config={config} />}
    </div>
  )
}
