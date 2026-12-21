/* SPDX-License-Identifier: GPL-3.0-or-later */
export const HOLD = 0.94
export const PLATFORM = 0.5

export interface ZoneProgressInput {
  travelMs: number
  elapsedMs: number
  stopping: boolean
  standing: boolean
  stopDelayMs: number
  departedMs: number | null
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
 * How far through its current zone the train probably is, from 0 (just entered) to 1, in the
 * way it is heading. It glides on at the estimated pace and slows to a hold just before the end
 * until the next sensor reports. At a station where it stops it eases to the platform half way
 * along, stands there, and once it leaves glides on from the platform.
 * @param input The estimated time to cross the zone, the time since the train entered it,
 * whether it is stopping or standing at a platform here, how long it takes to stop, and how
 * long ago it left the platform, or null when it has not stood here.
 */
export default function zoneProgress({
  travelMs,
  elapsedMs,
  stopping,
  standing,
  stopDelayMs,
  departedMs,
}: ZoneProgressInput): number {
  if (standing) return PLATFORM
  if (departedMs !== null) {
    return PLATFORM + (HOLD - PLATFORM) * glide(departedMs / (travelMs / 2))
  }
  if (stopping) {
    return PLATFORM * easeOut(elapsedMs / Math.max(1_000, stopDelayMs))
  }
  return HOLD * glide(elapsedMs / travelMs)
}
