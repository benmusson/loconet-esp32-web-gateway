/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

import type { TrainAppState } from '../../../../store/trainReducer'
import isDriving from '../isDriving'
import type { TrackGeometry } from '../trackPoint'
import zoneProgress from '../zoneProgress'
import zoneSpan from '../zoneSpan'
import zoneTravelMs from '../zoneTravelMs'

type Position = Pick<
  TrainAppState,
  'train' | 'trainAt' | 'zoneEntries' | 'departure'
>

function stopsHere(train: TrainStatus, atStation: boolean): boolean {
  const trip = train.timetable[0]
  const destination = trip?.to === train.zone && trip.laps === 0
  return atStation && train.state === 'arriving' && destination
}

function standsHere(train: TrainStatus, atStation: boolean): boolean {
  if (train.state === 'boarding') return true
  return atStation && !isDriving(train)
}

/**
 * Where the train probably is on the loop, as a fraction of the way round: within its zone's
 * stretch from how long it has been there at its present speed, counted from the end of the
 * stretch when it runs in reverse. The middle of the zone when the user asks for less motion.
 * @param position The train status, when it arrived, when the train entered recent zones and
 * when it last left a platform.
 * @param config The train configuration.
 * @param geometry The track's shape.
 * @param now The current browser time, in ms since the epoch.
 * @param reduced Whether to leave out the motion.
 * @returns The fraction, or null when the train has not been found.
 */
export default function trainFraction(
  { train, trainAt, zoneEntries, departure }: Position,
  config: TrainConfig,
  geometry: TrackGeometry,
  now: number,
  reduced = false
): number | null {
  if (!train || train.zone === null) return null
  const zone = config.zones[train.zone - 1]
  if (!zone) return null
  const span = zoneSpan(train.zone, config.zones, geometry)
  if (reduced) return span.center
  const enteredAt =
    zoneEntries.findLast((entry) => entry.zone === train.zone)?.at ??
    trainAt ??
    now
  const live = isDriving(train) || train.state === 'boarding'
  const progress = zoneProgress({
    travelMs: zoneTravelMs(train, train.zone, config),
    elapsedMs: (live ? now : (trainAt ?? now)) - enteredAt,
    stopping: stopsHere(train, zone.station),
    standing: standsHere(train, zone.station),
    stopDelayMs: zone.stop_delay_s * 1_000,
    departedMs: departure?.zone === train.zone ? now - departure.at : null,
  })
  const width = span.end - span.start
  return train.direction === 'reverse'
    ? span.end - width * progress
    : span.start + width * progress
}
