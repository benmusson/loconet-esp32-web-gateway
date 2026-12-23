/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

import isIdle from '../isIdle'

/**
 * Whether the timetable is in charge of the train: started, and neither stopped nor stalled.
 * @param train The train status.
 */
export default function isTimetableRunning(
  train: Pick<TrainStatus, 'mode' | 'state'>
): boolean {
  return train.mode === 'timetable' && !isIdle(train)
}
