import type { TrainStatus, TrainZone } from '@loconet-gateway/api'

export const HOLD = 0.94
export const PLATFORM = 0.5

export interface ZoneProgressInput {
  train: Pick<TrainStatus, 'state' | 'mode'>
  zone: TrainZone
  travelMs: number
  elapsedMs: number
}

function glide(fraction: number): number {
  if (fraction <= 0) return 0
  if (fraction >= 1) return 1
  return Math.tanh(1.6 * fraction) / Math.tanh(1.6)
}

function easeOut(fraction: number): number {
  const clamped = Math.min(1, Math.max(0, fraction))
  return 1 - (1 - clamped) ** 2
}

/**
 * How far through its current zone the train probably is, from 0 (just entered) to 1. It glides
 * forward at the estimated pace and slows to a hold just before the end until the next sensor
 * reports. In attract mode it stops half way into a station, waits there, then moves on.
 * @param input The train, its zone, the estimated travel time and the time since it entered.
 */
export default function zoneProgress({
  train,
  zone,
  travelMs,
  elapsedMs,
}: ZoneProgressInput): number {
  const stops = zone.station && train.mode === 'attract'
  if (!stops) return HOLD * glide(elapsedMs / travelMs)
  if (train.state === 'dwelling') return PLATFORM
  const arrivalMs = Math.max(1_000, zone.stop_delay_s * 1_000)
  if (train.state === 'approaching' || elapsedMs < arrivalMs) {
    return PLATFORM * easeOut(elapsedMs / arrivalMs)
  }
  const leftMs = elapsedMs - arrivalMs - zone.dwell_s * 1_000
  return PLATFORM + (HOLD - PLATFORM) * glide(leftMs / (travelMs / 2))
}
