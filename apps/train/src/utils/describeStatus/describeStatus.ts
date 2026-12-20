import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import nextStation from '../nextStation'
import parkingStation from '../parkingStation'
import showStartText from '../showStartText'
import zoneName from '../zoneName'

export type StatusTone = 'idle' | 'moving' | 'waiting' | 'problem'

export interface StatusDescription {
  headline: string
  detail: string | null
  nextStop: string | null
  tone: StatusTone
}

function stallReason(message: string | null): string | null {
  if (!message) return null
  const reason = message.replace(/^stopped:\s*/i, '')
  return reason.charAt(0).toUpperCase() + reason.slice(1)
}

function stoppedHeadline(train: TrainStatus, config: TrainConfig): string {
  if (train.show.scheduled && !train.show.active) {
    return showStartText(config.schedule, train.time)
  }
  const zone = train.zone === null ? null : config.zones[train.zone - 1]
  if (zone?.station) return `Parked at ${zone.name}`
  return 'Ready for the show'
}

function stoppedTone(train: TrainStatus): StatusTone {
  return train.mode === 'manual' && train.speed > 0 ? 'moving' : 'idle'
}

/**
 * The train's state in plain words for the status card: a headline such as
 * `On the way to Church`, an optional detail line, the next station, and a tone for colouring.
 * @param train The train status.
 * @param config The train configuration, for zone names, stations and the schedule.
 */
export default function describeStatus(
  train: TrainStatus,
  config: TrainConfig
): StatusDescription {
  const station = nextStation(config, train.zone)
  const nextStop =
    train.mode === 'attract' && station !== null
      ? zoneName(config, station)
      : null
  const here = train.zone === null ? null : zoneName(config, train.zone)
  const next =
    train.next_zone === null ? null : zoneName(config, train.next_zone)
  const base = {
    detail: train.state === 'stalled' ? null : train.message,
    nextStop,
  }

  if (train.state === 'stalled') {
    return {
      ...base,
      headline: 'The train has stopped',
      detail: stallReason(train.message),
      nextStop: null,
      tone: 'problem',
    }
  }
  if (train.finishing && train.state !== 'dwelling') {
    const park = parkingStation(config, train)
    return {
      ...base,
      headline:
        park === null
          ? 'Finishing the show'
          : `Heading to ${zoneName(config, park)} to park`,
      tone: 'moving',
    }
  }
  switch (train.state) {
    case 'starting':
      return { ...base, headline: 'All aboard', tone: 'moving' }
    case 'locating':
      return { ...base, headline: 'Finding the train', tone: 'moving' }
    case 'approaching':
      return {
        ...base,
        headline: here ? `Arriving at ${here}` : 'Arriving',
        tone: 'moving',
      }
    case 'dwelling':
      return {
        ...base,
        headline: here ? `Waiting at ${here}` : 'Waiting at the station',
        tone: 'waiting',
      }
    case 'running':
      if (train.mode === 'manual') {
        return {
          ...base,
          headline: 'Driving by hand',
          nextStop: null,
          tone: 'moving',
        }
      }
      return {
        ...base,
        headline: next ? `On the way to ${next}` : 'On the move',
        tone: 'moving',
      }
    case 'stopped':
      return {
        ...base,
        headline:
          train.mode === 'manual' && train.speed > 0
            ? 'Driving by hand'
            : stoppedHeadline(train, config),
        nextStop: null,
        tone: stoppedTone(train),
      }
  }
}
