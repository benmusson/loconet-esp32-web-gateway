/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The gateway's current time in ms since it started, estimated from the snapshot's clock.
 * @param clockOffset The state's clock offset, or null before the first snapshot.
 * @param now The browser's time.
 */
export default function gatewayNow(
  clockOffset: number | null,
  now: number = Date.now()
): number | null {
  return clockOffset === null ? null : now - clockOffset
}
