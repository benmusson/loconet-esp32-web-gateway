/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

/**
 * Whether the timetable is in charge of the train: started, and neither stopped nor stalled.
 * @param train The train status.
 */
export default function isTimetableRunning(train: TrainStatus): boolean {
  return (
    train.mode === 'timetable' &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
  )
}
