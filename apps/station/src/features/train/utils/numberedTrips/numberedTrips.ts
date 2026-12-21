/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus, TrainTrip } from '@loconet-web-gateway/api'

export interface NumberedTrip extends TrainTrip {
  number: number
}

/**
 * The timetable's trips numbered on from those completed since start-up, so the trip under way
 * keeps its number as the ones before it finish.
 * @param train The train's timetable and trips completed.
 */
export default function numberedTrips(
  train: Pick<TrainStatus, 'timetable' | 'trips'>
): NumberedTrip[] {
  return train.timetable.map((trip, index) => ({
    ...trip,
    number: train.trips + index + 1,
  }))
}
