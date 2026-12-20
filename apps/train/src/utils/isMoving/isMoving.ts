import type { TrainStatus } from '@loconet-gateway/api'

const MOVING: TrainStatus['state'][] = [
  'starting',
  'locating',
  'running',
  'approaching',
]

/**
 * Whether the train is driving, as opposed to stopped, stalled or waiting at a station.
 * @param train The train status.
 */
export default function isMoving(train: TrainStatus): boolean {
  if (train.mode === 'manual')
    return train.speed > 0 && train.state !== 'stalled'
  return MOVING.includes(train.state)
}
