/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus, TrainZone } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'
import { Card, Table, useNow, useReceivedAt } from '@loconet-web-gateway/ui'

import EmptyPanel from '../../components/EmptyPanel'
import StationIcon from '../../components/StationIcon'
import directionLabel from '../../features/train/utils/directionLabel'
import numberedTrips from '../../features/train/utils/numberedTrips'
import paceLabel from '../../features/train/utils/paceLabel'
import tripTime from '../../features/train/utils/tripTime'
import TripTimeCell from './TripTimeCell'

export interface TimetableProps {
  train: TrainStatus
  zones: TrainZone[]
}

function emptyText(train: TrainStatus): string {
  if (train.mode === 'manual') return 'Start the timetable to plan trips.'
  return 'Trips are planned when the timetable starts.'
}

/**
 * The upcoming trips: the one under way or next to leave first, each with its stations,
 * direction, pace, extra laps, and estimated departure and arrival.
 */
export default function Timetable({ train, zones }: TimetableProps) {
  const receivedAt = useReceivedAt(train.timetable)
  const now = useNow(1_000)

  return (
    <Card
      title="Timetable"
      description="The trip under way or next to leave, then the ones after it. Times are estimates."
    >
      {train.timetable.length === 0 ? (
        <EmptyPanel icon="route" title="No trips planned">
          {emptyText(train)}
        </EmptyPanel>
      ) : (
        <Table
          compact
          aria-label="Upcoming trips"
          head={
            <>
              <th data-align="end">No.</th>
              <th>Trip</th>
              <th className="trip-optional">Direction</th>
              <th className="trip-optional">Pace</th>
              <th data-align="end">Extra laps</th>
              <th data-align="end">Departs</th>
              <th data-align="end">Arrives</th>
            </>
          }
        >
          {numberedTrips(train).map((trip, index) => (
            <tr key={trip.number} data-current={index === 0 || undefined}>
              <td data-align="end" className="mono muted">
                {trip.number}
              </td>
              <td>
                <span className="trip-route">
                  {zoneName(zones, trip.from, '—')}
                  <StationIcon name="arrowRight" size={12} />
                  {zoneName(zones, trip.to)}
                </span>
              </td>
              <td className="trip-optional">
                {directionLabel(trip.direction)}
              </td>
              <td className="trip-optional" data-pace={trip.pace}>
                {paceLabel(trip.pace)}
              </td>
              <td data-align="end" className="mono">
                {trip.laps}
              </td>
              <TripTimeCell
                time={tripTime(trip.departs_in_ms, receivedAt, now)}
              />
              <TripTimeCell
                time={tripTime(trip.arrives_in_ms, receivedAt, now)}
              />
            </tr>
          ))}
        </Table>
      )}
    </Card>
  )
}
