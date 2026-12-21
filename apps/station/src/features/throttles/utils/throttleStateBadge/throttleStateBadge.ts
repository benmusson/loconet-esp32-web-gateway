/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'
import type { Tone } from '@loconet-web-gateway/ui'

export type ThrottleState = Throttle['state']

const states: Record<ThrottleState, { label: string; tone: Tone }> = {
  requesting: { label: 'Requesting', tone: 'info' },
  claiming: { label: 'Claiming', tone: 'info' },
  in_use: { label: 'Driving', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  lost: { label: 'Lost', tone: 'warning' },
  released: { label: 'Released', tone: 'neutral' },
}

/**
 * The badge label and tone for a throttle state.
 * @param state The throttle's state.
 */
export default function throttleStateBadge(state: ThrottleState) {
  return states[state]
}
