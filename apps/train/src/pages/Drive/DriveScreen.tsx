/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

import DriveDesk from '../../features/drive/components/DriveDesk'
import DriveReadout from '../../features/drive/components/DriveReadout'
import useDriving from '../../features/drive/hooks/useDriving'
import VillageMap from '../../features/village/components/VillageMap'

export interface DriveScreenProps {
  train: TrainStatus
  config: TrainConfig
}

const MAP_INSETS = { top: 12, right: 12, bottom: 96, left: 12 }

/**
 * The map in a frame with the driver's plaque on it, and the control stand beside or under it.
 */
export default function DriveScreen({ train, config }: DriveScreenProps) {
  const driving = useDriving(train, config)
  return (
    <main className="drive-screen">
      <div className="drive-map">
        <VillageMap train={train} config={config} insets={MAP_INSETS} />
        <DriveReadout
          train={train}
          config={config}
          speed={driving.speed}
          paused={driving.paused}
        />
      </div>
      <DriveDesk train={train} config={config} driving={driving} />
    </main>
  )
}
