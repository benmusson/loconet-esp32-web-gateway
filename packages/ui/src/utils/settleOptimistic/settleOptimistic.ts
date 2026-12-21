/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface Pending<Value> {
  value: Value
  since: number
}

/**
 * What to show for a value changed here before the server agrees: the change while it is
 * pending, until the server reports the same value or the wait runs out.
 * @param pending The change made here and when, or null.
 * @param server The value the server last reported.
 * @param now The time now, in milliseconds.
 * @param waitMs How long to trust the change without the server agreeing.
 * @returns The value to show and whether the change is still pending.
 */
export default function settleOptimistic<Value>(
  pending: Pending<Value> | null,
  server: Value,
  now: number,
  waitMs: number
): { value: Value; pending: boolean } {
  if (pending === null || Object.is(pending.value, server)) {
    return { value: server, pending: false }
  }
  if (now - pending.since >= waitMs) return { value: server, pending: false }
  return { value: pending.value, pending: true }
}
