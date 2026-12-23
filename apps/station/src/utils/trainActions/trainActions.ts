/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'
import { isIdle } from '@loconet-web-gateway/common'

export interface TrainActions {
  start: boolean
  finish: boolean
  stop: boolean
}

/**
 * Which train buttons fit its state: Start when it is stopped or stalled, Finish while the
 * timetable runs, and Stop whenever it may be moving.
 * @param train The train's status.
 */
export default function trainActions(
  train: Pick<TrainStatus, 'state' | 'mode' | 'finishing'>
): TrainActions {
  const idle = isIdle(train)
  return {
    start: idle,
    finish: !idle && train.mode === 'timetable' && !train.finishing,
    stop: train.state !== 'stopped',
  }
}
