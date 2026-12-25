/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

const MOVING: TrainStatus['state'][] = [
  'starting',
  'locating',
  'running',
  'arriving',
]

/**
 * Whether the train is driving, as opposed to stopped, stalled or boarding at a station.
 * @param train The train status.
 */
export default function isDriving(train: TrainStatus): boolean {
  if (train.mode === 'manual')
    return train.speed > 0 && train.state !== 'stalled'
  return MOVING.includes(train.state)
}
