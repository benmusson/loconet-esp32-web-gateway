/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useNow, useReceivedAt } from '@esp32-web/ui'
import type { TrainStatus, TrainZone } from '@loconet-gateway/api'
import { zoneName } from '@loconet-gateway/common'

import tripText from '../../features/train/utils/tripText'

export interface TrainTripLineProps {
  train: TrainStatus
  zones: TrainZone[]
}

/**
 * The trip under way or next to leave in a line, or nothing outside the timetable.
 */
export default function TrainTripLine({ train, zones }: TrainTripLineProps) {
  const receivedAt = useReceivedAt(train.timetable)
  const now = useNow(1_000)
  const trip = train.timetable[0]
  if (!trip) return null
  return (
    <p className="mini-train-trip">
      <strong>To {zoneName(zones, trip.to)}</strong>
      <span className="muted">{tripText(trip, receivedAt, now)}</span>
    </p>
  )
}
