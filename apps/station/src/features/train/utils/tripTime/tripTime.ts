/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface TripTime {
  at: number
  left: number
}

/**
 * When a departure or arrival the gateway estimated falls, in ms since the epoch, and how long
 * is left until then, or null without an estimate.
 * @param inMs How long until it, as the gateway reported, or null.
 * @param receivedAt When this browser received the report, in ms since the epoch.
 * @param now The current time in ms since the epoch.
 */
export default function tripTime(
  inMs: number | null,
  receivedAt: number,
  now: number
): TripTime | null {
  if (inMs === null) return null
  const at = receivedAt + inMs
  return { at, left: Math.max(0, at - now) }
}
