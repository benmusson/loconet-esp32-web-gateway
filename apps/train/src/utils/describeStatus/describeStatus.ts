import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import showStartText from '../showStartText'
import zoneName from '../zoneName'

export type StatusTone = 'idle' | 'moving' | 'waiting' | 'problem'

export interface StatusDescription {
  headline: string
  detail: string | null
  tone: StatusTone
}

function stalledHeadline(train: TrainStatus, config: TrainConfig): string {
  if (train.message) return train.message
  if (train.zone === null) return 'Stopped: the train is not moving'
  const timeout = config.zones[train.zone - 1]?.timeout_s
  const after = `after the ${zoneName(config, train.zone)}`
  return timeout
    ? `Stopped: no movement for ${timeout} s ${after}`
    : `Stopped: no movement ${after}`
}

function stoppedHeadline(train: TrainStatus, config: TrainConfig): string {
  if (train.show.scheduled && !train.show.active) {
    return showStartText(config.schedule, train.time)
  }
  return 'Stopped'
}

/**
 * The train's state in plain words for the home screen: a headline such as
 * `Running, heading to the Church`, an optional detail line, and a tone for colouring it.
 * @param train The train status.
 * @param config The train configuration, for zone names and the schedule.
 */
export default function describeStatus(
  train: TrainStatus,
  config: TrainConfig
): StatusDescription {
  const detail = train.state === 'stalled' ? null : train.message
  const here = train.zone === null ? null : zoneName(config, train.zone)
  const next =
    train.next_zone === null ? null : zoneName(config, train.next_zone)
  switch (train.state) {
    case 'stalled':
      return {
        headline: stalledHeadline(train, config),
        detail,
        tone: 'problem',
      }
    case 'starting':
      return { headline: 'Starting the train', detail, tone: 'moving' }
    case 'locating':
      return { headline: 'Finding the train', detail, tone: 'moving' }
    case 'approaching':
      return {
        headline: here ? `Arriving at the ${here}` : 'Arriving',
        detail,
        tone: 'moving',
      }
    case 'dwelling':
      return {
        headline: here ? `Waiting at the ${here}` : 'Waiting',
        detail,
        tone: 'waiting',
      }
    case 'running':
      if (train.mode === 'manual') {
        return { headline: 'Driving by hand', detail, tone: 'moving' }
      }
      return {
        headline: next ? `Running, heading to the ${next}` : 'Running',
        detail,
        tone: 'moving',
      }
    case 'stopped':
      return { headline: stoppedHeadline(train, config), detail, tone: 'idle' }
  }
}
