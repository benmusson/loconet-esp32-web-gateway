import type { TrainStatus } from '@loconet-gateway/api'

export interface TrainActions {
  start: boolean
  park: boolean
  stop: boolean
}

/**
 * Which train buttons fit its state: Start when it is stopped or stalled, Park while attract mode
 * runs, and Stop whenever it may be moving.
 * @param train The train's status.
 */
export default function trainActions(
  train: Pick<TrainStatus, 'state' | 'mode' | 'finishing'>
): TrainActions {
  const idle = train.state === 'stopped' || train.state === 'stalled'
  return {
    start: idle,
    park: !idle && train.mode === 'attract' && !train.finishing,
    stop: train.state !== 'stopped',
  }
}
