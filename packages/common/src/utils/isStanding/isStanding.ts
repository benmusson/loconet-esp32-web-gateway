/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

/** The train's states while it stands still on purpose or not: boarding at a station, stopped or stalled. */
export const STANDING_STATES: readonly TrainStatus['state'][] = [
  'boarding',
  'stopped',
  'stalled',
]

/**
 * Whether the train stands still in this state.
 * @param state The train's state.
 */
export default function isStanding(state: TrainStatus['state']): boolean {
  return STANDING_STATES.includes(state)
}
