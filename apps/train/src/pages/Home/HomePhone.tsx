/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { trainButtons } from '@loconet-web-gateway/common'
import { Tray, useElementSize, useSafeArea } from '@loconet-web-gateway/ui'
import { type ReactNode, useCallback, useState } from 'react'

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
import trayDetents from './trayDetents'

export interface HomePhoneProps {
  train: TrainStatus
  config: TrainConfig
  menu: ReactNode
  notices: ReactNode
}

const KEYS_AT_HAND = 4
const GAP = 8

/**
 * The station on a phone: the village fills the screen, the status floats over the sky, and a
 * tray at the bottom holds what everyone needs (the main action, the train's keys, the village lights and
 * the way in to driving it yourself). Pulled up, it shows the departure board, then the night's trips and the way in
 * to arranging the village.
 */
export default function HomePhone({
  train,
  config,
  menu,
  notices,
}: HomePhoneProps) {
  const safe = useSafeArea()
  const [screenRef, screen] = useElementSize<HTMLDivElement>()
  const [topRef, top] = useElementSize<HTMLDivElement>()
  const [peekRef, peek] = useElementSize<HTMLDivElement>()
  const [boardRef, board] = useElementSize<HTMLDivElement>()
  const [moreRef, more] = useElementSize<HTMLDivElement>()
  const [detent, setDetent] = useState(0)
  const [home, setHome] = useState<HTMLDivElement | null>(null)
  const attachHome = useCallback(
    (element: HTMLDivElement | null) => {
      screenRef(element)
      setHome(element)
    },
    [screenRef]
  )
  const buttons = trainButtons(config)
  const lights = useVillageLights()
  const detents = trayDetents({
    screen: screen.height,
    safeTop: safe.top,
    sections: [peek.height, board.height, more.height],
  })
  const tray = detents[0] ?? 0

  return (
    <div ref={attachHome} className="home" data-layout="phone">
      <VillageMap
        train={train}
        config={config}
        insets={{
          top: safe.top + top.height + GAP * 2,
          right: GAP,
          bottom: tray + GAP,
          left: GAP,
        }}
      />
      <div ref={topRef} className="home-top">
        <StatusPanel train={train} config={config} accessory={menu} />
        {notices}
      </div>
      <Tray
        label="Controls"
        className="home-tray"
        detents={tray > 0 ? detents : [1]}
        detent={detent}
        onDetentChange={setDetent}
        container={home}
      >
        <div ref={peekRef} className="home-tray-section">
          <MainAction train={train} config={config} />
          <FunctionKeys
            train={train}
            buttons={buttons.slice(
              0,
              lights.enabled ? KEYS_AT_HAND - 1 : KEYS_AT_HAND
            )}
            extra={lights.enabled && <VillageLightsKey lights={lights} />}
          />
          <DriveEntry />
        </div>
        <div ref={boardRef} className="home-tray-section">
          <DepartureBoard train={train} config={config} />
        </div>
        <div ref={moreRef} className="home-tray-section">
          <FunctionKeys
            train={train}
            buttons={buttons.slice(
              lights.enabled ? KEYS_AT_HAND - 1 : KEYS_AT_HAND
            )}
            label="More train buttons"
          />
          <TrainFacts train={train} />
          <VillageEntry />
        </div>
      </Tray>
    </div>
  )
}
