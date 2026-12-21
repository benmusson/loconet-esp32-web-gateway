/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Power, TrainState } from '@loconet-web-gateway/api'
import type { Tone } from '@loconet-web-gateway/ui'

const looks: Record<TrainState, { label: string; tone: Tone }> = {
  stopped: { label: 'Stopped', tone: 'neutral' },
  starting: { label: 'Starting', tone: 'info' },
  locating: { label: 'Finding the train', tone: 'info' },
  running: { label: 'Running', tone: 'success' },
  arriving: { label: 'Arriving', tone: 'success' },
  boarding: { label: 'Boarding', tone: 'warning' },
  stalled: { label: 'Stalled', tone: 'danger' },
}

/**
 * The badge label and tone for a train state, or `Power off` while track power is off.
 * @param state The train's state.
 * @param power The track power state.
 */
export default function trainStateLook(
  state: TrainState,
  power: Power['state'] = 'on'
): { label: string; tone: Tone } {
  if (power === 'off' || power === 'emergency_stop') {
    return { label: 'Power off', tone: 'danger' }
  }
  return looks[state]
}
