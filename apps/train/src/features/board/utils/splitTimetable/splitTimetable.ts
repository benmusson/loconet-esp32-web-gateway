/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus, TrainTrip } from '@loconet-web-gateway/api'

export interface SplitTimetable {
  underWay: TrainTrip | null
  departures: TrainTrip[]
}

/**
 * The timetable split into the trip under way, if the train has left, and the departures still
 * to come.
 * @param train The train status.
 */
export default function splitTimetable(
  train: Pick<TrainStatus, 'state' | 'timetable'>
): SplitTimetable {
  const [first, ...rest] = train.timetable
  const left =
    first !== undefined &&
    first.departs_in_ms === null &&
    train.state !== 'boarding'
  return left
    ? { underWay: first, departures: rest }
    : { underWay: null, departures: train.timetable }
}
