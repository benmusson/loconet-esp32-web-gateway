/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * Whether a function key shows as on: the latest change still on its way to the gateway, or what
 * the gateway reports once none is. A change that fails stops being pending, so the key falls
 * back to the gateway's state.
 * @param pending The values of the function's pending changes, oldest first.
 * @param reported What the gateway reports.
 */
export default function shownFunction(
  pending: readonly boolean[],
  reported: boolean
): boolean {
  return pending.at(-1) ?? reported
}
