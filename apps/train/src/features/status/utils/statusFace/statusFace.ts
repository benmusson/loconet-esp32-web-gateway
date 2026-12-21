/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Power, TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'

import describeStatus, {
  type StatusTone,
} from '../../../../utils/describeStatus'
import { hoursNowText, nextShowText } from '../../../../utils/hoursText'

export interface StatusFace {
  label: string
  place: string
  detail: string | null
  tone: StatusTone
  countdown: boolean
}

type Face = Omit<StatusFace, 'tone' | 'countdown'>

function name(config: TrainConfig, zone: number | null): string | null {
  return zone === null ? null : zoneName(config.zones, zone)
}

function wayLine(train: TrainStatus, config: TrainConfig): string | null {
  const here = name(config, train.zone)
  if (here === null || train.zone === null) return null
  const leaving =
    config.zones[train.zone - 1]?.station &&
    train.timetable[0]?.from === train.zone
  return `${leaving ? 'Leaving' : 'Passing'} ${here}`
}

function stoppedFace(
  train: TrainStatus,
  config: TrainConfig,
  locale?: string
): Face {
  const closed = train.hours.scheduled && !train.hours.open
  const zone = train.zone === null ? null : config.zones[train.zone - 1]
  const hours = closed
    ? nextShowText(config.hours, train.time, locale)
    : hoursNowText(config.hours, train.hours.open, train.time, locale)
  if (zone?.station) {
    return {
      label: closed ? 'All tucked in at' : 'Waiting at',
      place: zone.name,
      detail: hours,
    }
  }
  if (closed) return { label: 'The station is', place: 'Closed', detail: hours }
  if (zone) return { label: 'Stopped near', place: zone.name, detail: hours }
  return { label: 'Ready for', place: 'The first train', detail: hours }
}

function stalledFace(train: TrainStatus, config: TrainConfig): Face {
  const next = name(config, train.next_zone)
  return next
    ? {
        label: 'Stopped short of',
        place: next,
        detail: "Check it's on the rails, then tap Try again.",
      }
    : {
        label: 'Needs a hand',
        place: 'The train stopped',
        detail: "Check it's on the rails.",
      }
}

function movingFace(train: TrainStatus, config: TrainConfig): Face {
  const status = describeStatus(train, config)
  const next = status.nextStop
  const here = name(config, train.zone)
  switch (train.state) {
    case 'starting':
      return {
        label: 'All aboard at',
        place: here ?? 'The station',
        detail: next ? `Next stop ${next}` : null,
      }
    case 'locating':
      return { label: 'Starting', place: 'Finding the train', detail: null }
    case 'arriving':
      return {
        label: 'Arriving at',
        place: name(config, status.nextStopZone) ?? here ?? 'The station',
        detail: 'Slowing for the platform',
      }
    case 'boarding': {
      const to = train.timetable[0]?.to ?? null
      return {
        label: 'Boarding at',
        place: here ?? 'The station',
        detail: to === null ? null : `Next stop ${name(config, to)}`,
      }
    }
    default:
      return next
        ? {
            label: train.finishing ? 'Last stop' : 'Next stop',
            place: next,
            detail: wayLine(train, config),
          }
        : { label: 'On the way', place: here ?? 'The village', detail: null }
  }
}

/**
 * What the status panel says, each fact once: a small label, a place in large type and one
 * supporting line, such as `Next stop` / `Westbury` / `Passing Bridge`. A problem comes first,
 * with what to do about it; a closed station says when the next show starts.
 * @param train The train status.
 * @param config The train configuration, for names, stations and the hours.
 * @param power The track power state.
 * @param locale A BCP 47 locale for times; the browser's when left out.
 */
export default function statusFace(
  train: TrainStatus,
  config: TrainConfig,
  power: Power['state'] = 'on',
  locale?: string
): StatusFace {
  const status = describeStatus(train, config, power)
  const face = (fields: Face, countdown = false): StatusFace => ({
    ...fields,
    tone: status.tone,
    countdown,
  })
  if (status.problem === 'stall') return face(stalledFace(train, config))
  if (status.problem) {
    return face({
      label: 'Needs a hand',
      place: status.headline,
      detail: status.detail,
    })
  }
  const manual = train.mode === 'manual' && train.state !== 'stopped'
  if (manual || (train.state === 'stopped' && train.speed > 0)) {
    return face({
      label: 'Driving by hand',
      place: name(config, train.zone) ?? 'The village',
      detail: null,
    })
  }
  if (train.state === 'stopped') return face(stoppedFace(train, config, locale))
  if (train.state === 'stalled') return face(stalledFace(train, config))
  return face(movingFace(train, config), train.state === 'boarding')
}
