/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Throttle } from '@loconet-web-gateway/api'

export type ThrottleError = NonNullable<Throttle['error']>

const errors: Record<ThrottleError, string> = {
  no_free_slot: 'The command station has no free slot.',
  in_use: 'Another throttle is driving this loco.',
  refused: 'The command station refused the request.',
  timeout: 'The command station did not answer.',
  send_failed: 'The gateway could not send to the bus.',
}

/**
 * A sentence explaining why acquiring a loco failed.
 * @param error The throttle's error, or null.
 */
export default function throttleErrorText(error: Throttle['error']): string {
  return error ? errors[error] : 'The loco could not be acquired.'
}
