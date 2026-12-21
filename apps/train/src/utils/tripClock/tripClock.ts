/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * When a departure or arrival the gateway estimated falls, as a date, or null without an
 * estimate.
 * @param inMs How long until it, as the gateway reported, or null.
 * @param receivedAt When this browser received the report, in ms since the epoch, or null.
 */
export default function tripClock(
  inMs: number | null,
  receivedAt: number | null
): Date | null {
  if (inMs === null || receivedAt === null) return null
  return new Date(receivedAt + inMs)
}
