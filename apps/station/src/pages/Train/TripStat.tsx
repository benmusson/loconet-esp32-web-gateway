import type { TrainStatus, TrainZone } from '@loconet-gateway/api'

import Stat from '../../components/Stat'
import useNow from '../../hooks/useNow'
import useReceivedAt from '../../hooks/useReceivedAt'
import tripText from '../../utils/tripText'
import zoneName from '../../utils/zoneName'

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
