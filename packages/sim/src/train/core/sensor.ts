/* SPDX-License-Identifier: GPL-3.0-or-later */

import { isMoving } from './motion.ts'
import { paceSpeed, scaleMs, zoneAhead } from './route.ts'
import { enterZone } from './timetable.ts'
import type { Train, TrainOutput } from './types.ts'

const AVERAGE_WEIGHT = 4

type Entry = 'first' | 'next' | 'past_tail' | 'out_of_order'

function zoneForSensor(train: Train, address: number): number | null {
  const index = train.config.zones.findIndex((zone) => zone.sensor === address)
  return index < 0 ? null : index + 1
}

function classifyEntry(train: Train, zone: number): Entry {
  if (train.zone === null) return 'first'
  const next = zoneAhead(train.config, train.zone, train.direction)
  if (zone === next) return 'next'
  if (zone === zoneAhead(train.config, next, train.direction)) {
    return 'past_tail'
  }
  return 'out_of_order'
}

const average = (previous: number | null, sample: number) =>
  previous === null
    ? sample
    : Math.trunc((previous * (AVERAGE_WEIGHT - 1) + sample) / AVERAGE_WEIGHT)

function timeCrossing(train: Train, now: number): void {
  const stats = train.zone_stats[(train.zone as number) - 1]
  if (!train.crossing_valid || stats.entered_ms === null) return
  const regular = paceSpeed(train.config, 'regular')
  const crossing = scaleMs(now - stats.entered_ms, train.speed, regular)
  stats.last_ms = crossing
  stats.average_ms = average(stats.average_ms, crossing)
}

function reportSkip(train: Train): void {
  if (!isMoving(train)) return
  train.message = 'zone_skipped'
  train.message_zone = zoneAhead(train.config, train.zone, train.direction)
}

function noteEntry(train: Train, zone: number, now: number): void {
  const entry = classifyEntry(train, zone)
  if (entry === 'next') timeCrossing(train, now)
  if (entry === 'out_of_order') reportSkip(train)
}

/**
 * A sensor report. Only a sensor turning on that belongs to a zone matters.
 * @param train The train.
 * @param address The sensor's address.
 * @param on Whether it reports the zone occupied.
 * @param now The gateway's clock.
 */
export function trainSensor(
  train: Train,
  address: number,
  on: boolean,
  now: number
): TrainOutput {
  const zone = zoneForSensor(train, address)
  if (!on || zone === null || zone === train.zone) {
    return { acquire: false, drive: null, changed: false }
  }
  noteEntry(train, zone, now)
  train.zone_stats[zone - 1].entered_ms = now
  train.zone = zone
  if (isMoving(train)) enterZone(train, now)
  train.crossing_valid = isMoving(train)
  return { acquire: false, drive: null, changed: true }
}
