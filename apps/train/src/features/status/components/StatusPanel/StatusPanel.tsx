/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import type { ReactNode } from 'react'

import useTrain from '../../../../hooks/useTrain'
import statusFace from '../../utils/statusFace'
import tripProgress from '../../utils/tripProgress'
import DepartureCountdown from '../DepartureCountdown'
import StationStatus from '../StationStatus'

export interface StatusPanelProps {
  train: TrainStatus
  config: TrainConfig
  accessory?: ReactNode
}

/**
 * The train's status as the station tells it: where it is going or waiting, the countdown while
 * boarding, and how far it is between stations.
 */
export default function StatusPanel({
  train,
  config,
  accessory,
}: StatusPanelProps) {
  const trainAt = useTrain((state) => state.trainAt)
  const power = useTrain((state) => state.power.state)
  const face = statusFace(train, config, power)
  const departsInMs = face.countdown
    ? (train.timetable[0]?.departs_in_ms ?? null)
    : null
  return (
    <StationStatus
      face={face}
      progress={tripProgress(train, config)}
      accessory={accessory}
      countdown={
        departsInMs !== null && (
          <DepartureCountdown departsInMs={departsInMs} receivedAt={trainAt} />
        )
      }
    />
  )
}
