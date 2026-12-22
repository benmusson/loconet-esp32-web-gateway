/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { trainButtons } from '@loconet-web-gateway/common'
import {
  GlassPanel,
  useElementSize,
  useMediaQuery,
  useSafeArea,
} from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import DepartureBoard from '../../features/board/components/DepartureBoard'
import DriveEntry from '../../features/drive/components/DriveEntry'
import FunctionKeys from '../../features/drive/components/FunctionKeys'
import MainAction from '../../features/drive/components/MainAction'
import VillageLightsKey from '../../features/lights/components/VillageLightsKey'
import useVillageLights from '../../features/lights/hooks/useVillageLights'
import StatusPanel from '../../features/status/components/StatusPanel'
import TrainFacts from '../../features/status/components/TrainFacts'
import VillageEntry from '../../features/village/components/VillageEntry'
import VillageMap from '../../features/village/components/VillageMap'

export interface HomeWideProps {
  train: TrainStatus
  config: TrainConfig
  menu: ReactNode
  notices: ReactNode
}

const GAP = 16

/**
 * The station on a tablet, like a diorama: the village fills the screen, the status and the
 * departure board stand beside it (above it when upright) with the way in to arranging the village, and the
 * controls sit along the bottom.
 */
export default function HomeWide({
  train,
  config,
  menu,
  notices,
}: HomeWideProps) {
  const safe = useSafeArea()
  const [sideRef, side] = useElementSize<HTMLDivElement>()
  const [barRef, bar] = useElementSize<HTMLDivElement>()
  const upright = useMediaQuery('(orientation: portrait)')
  const lights = useVillageLights()
  const beside = upright ? 0 : side.width + GAP
  const above = upright ? side.height + GAP : 0
  return (
    <div className="home" data-layout="wide">
      <VillageMap
        train={train}
        config={config}
        insets={{
          top: safe.top + above + GAP,
          right: safe.right + GAP,
          bottom: safe.bottom + bar.height + GAP * 2,
          left: safe.left + beside + GAP,
        }}
      />
      <div className="home-side">
        <div ref={sideRef} className="home-side-content">
          <div className="home-side-status">
            <StatusPanel train={train} config={config} accessory={menu} />
            {notices}
          </div>
          <div className="home-side-board">
            <DepartureBoard train={train} config={config} />
            <GlassPanel className="home-facts">
              <TrainFacts train={train} />
            </GlassPanel>
            <VillageEntry />
          </div>
        </div>
      </div>
      <div ref={barRef} className="home-bar">
        <MainAction train={train} config={config} />
        <FunctionKeys
          train={train}
          buttons={trainButtons(config)}
          extra={lights.enabled && <VillageLightsKey lights={lights} />}
        />
        <DriveEntry compact />
      </div>
    </div>
  )
}
