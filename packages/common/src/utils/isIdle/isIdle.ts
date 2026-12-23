/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

/**
 * Whether the train is waiting to be started: stopped, or stalled after a problem.
 * @param train The train status.
 */
export default function isIdle(train: Pick<TrainStatus, 'state'>): boolean {
  return train.state === 'stopped' || train.state === 'stalled'
}
