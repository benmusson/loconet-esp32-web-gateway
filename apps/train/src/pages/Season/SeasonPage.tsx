/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { hashFor, NavBar, NavBarAction } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import Screen from '../../components/Screen'
import useTestLap from '../../features/season/hooks/useTestLap'
import useSettings from '../../hooks/useSettings'
import BackupGroup from './BackupGroup'
import GettingReady from './GettingReady'
import PackingUp from './PackingUp'
import TestLapPage from './TestLapPage'
import './season.css'

export interface SeasonPageProps {
  path: string[]
}

function SeasonViews({
  config,
  path,
}: {
  config: TrainConfig
  path: string[]
}) {
  const lap = useTestLap(config)
  const [backedUp, setBackedUp] = useState(false)

  if (path.length === 1 && path[0] === 'lap') {
    return <TestLapPage config={config} lap={lap} />
  }

  return (
    <Screen
      nav={
        <NavBar
          title="The season"
          large
          trailing={
            <NavBarAction strong href={hashFor('home')}>
              Done
            </NavBarAction>
          }
        />
      }
    >
      <p className="screen-intro">
        Getting the train ready each winter, and packing it away after.
      </p>
      <GettingReady config={config} lapStatus={lap.status} />
      <PackingUp
        config={config}
        backedUp={backedUp}
        onBackedUp={() => setBackedUp(true)}
      />
      <BackupGroup config={config} onBackedUp={() => setBackedUp(true)} />
    </Screen>
  )
}

/**
 * The jobs of the season, opened over the station: getting the train ready in winter with a test
 * lap and the opening hours, packing it away after, and keeping a backup of the settings.
 */
export default function SeasonPage({ path }: SeasonPageProps) {
  const config = useSettings().data?.config
  return config ? <SeasonViews config={config} path={path} /> : null
}
