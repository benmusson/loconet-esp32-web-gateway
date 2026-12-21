/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrainConfig,
  TrainStatus,
  TrainTrip,
} from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'

function serviceName(trip: TrainTrip): string {
  if (trip.pace === 'express') return 'express'
  if (trip.pace === 'leisurely') return 'slow train'
  return 'train'
}

function onTheWay(trip: TrainTrip, config: TrainConfig): string {
  const to = zoneName(config.zones, trip.to)
  if (trip.laps > 0) return `Calling at ${to}, after a turn round the village`
  if (trip.direction === 'reverse')
    return `Calling at ${to}, running in reverse`
  if (trip.pace === 'express') return `Express to ${to}, no stops on the way`
  if (trip.pace === 'leisurely') return `Calling at ${to}, at a gentle pace`
  return `Calling at ${to}`
}

/**
 * A short line in the station master's voice for the departure board, such as
 * `The express to Westbury is now boarding`, or null when there is nothing to announce.
 * @param train The train status.
 * @param config The train configuration, for station names.
 */
export default function announcement(
  train: TrainStatus,
  config: TrainConfig
): string | null {
  const trip = train.timetable[0]
  if (train.mode !== 'timetable' || !trip) return null
  if (train.finishing) return 'This is the last train tonight'
  switch (train.state) {
    case 'starting':
      return 'Stand clear, the train is about to depart'
    case 'boarding':
      return `The ${serviceName(trip)} to ${zoneName(config.zones, trip.to)} is now boarding`
    case 'arriving':
      return trip.from === null
        ? `Now arriving at ${zoneName(config.zones, trip.to)}`
        : `The train now arriving is from ${zoneName(config.zones, trip.from)}`
    case 'running':
      return onTheWay(trip, config)
    default:
      return null
  }
}
