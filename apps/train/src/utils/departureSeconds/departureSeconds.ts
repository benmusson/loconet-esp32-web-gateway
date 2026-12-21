/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Whole seconds until the train leaves a station, counting down locally between updates.
 * @param departsInMs `departs_in_ms` from the last train status, or null when not waiting.
 * @param receivedAt The browser time that status arrived.
 * @param now The browser time now.
 * @returns Seconds rounded up, never below 0, or null when not waiting.
 */
export default function departureSeconds(
  departsInMs: number | null,
  receivedAt: number | null,
  now: number
): number | null {
  if (departsInMs === null || receivedAt === null) return null
  return Math.max(0, Math.ceil((receivedAt + departsInMs - now) / 1_000))
}
