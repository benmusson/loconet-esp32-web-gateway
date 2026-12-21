/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus, TrainZone } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'
import { useNow, useReceivedAt } from '@loconet-web-gateway/ui'

import Stat from '../../components/Stat'
import tripText from '../../features/train/utils/tripText'

export interface TripStatProps {
  train: TrainStatus
  zones: TrainZone[]
}

/**
 * The trip under way or next to leave: where it goes, and when it leaves or arrives.
 */
export default function TripStat({ train, zones }: TripStatProps) {
  const receivedAt = useReceivedAt(train.timetable)
  const now = useNow(1_000)
  const trip = train.timetable[0]

  return (
    <Stat
      label="Trip"
      icon="route"
      value={trip ? `To ${zoneName(zones, trip.to)}` : 'None'}
      detail={
        trip
          ? tripText(trip, receivedAt, now)
          : train.mode === 'manual'
            ? 'Driven by hand'
            : 'Not planned'
      }
    />
  )
}
