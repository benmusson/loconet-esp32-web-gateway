import type { Power, TrainConfig, TrainStatus } from '@loconet-gateway/api'

import nextStation from '../nextStation'
import parkingStation from '../parkingStation'
import showStartText from '../showStartText'
import zoneName from '../zoneName'

export type StatusTone = 'idle' | 'moving' | 'waiting' | 'problem'
export type StatusProblem = 'power' | 'stall' | null

export interface StatusDescription {
  headline: string
  detail: string | null
  nextStop: string | null
  nextStopZone: number | null
  tone: StatusTone
  problem: StatusProblem
}

function stoppedHeadline(
  train: TrainStatus,
  config: TrainConfig,
  locale?: string
): string {
  if (train.show.scheduled && !train.show.active) {
    return showStartText(config.schedule, train.time, locale)
  }
  const zone = train.zone === null ? null : config.zones[train.zone - 1]
  if (zone?.station) return `Parked at ${zone.name}`
  return 'Ready for the show'
}

/**
 * The train's state in plain words for the ticket, telling one story: where the train is now in
 * the headline (`Passing Church`, `Waiting at Station`), the next station it will stop at, and a
 * tone for colouring. Track power that is off and a stalled train come first, with what to do.
 * @param train The train status.
 * @param config The train configuration, for zone names, stations and the schedule.
 * @param power The track power state; `unknown` is ignored.
 * @param locale A BCP 47 locale for show times; the browser's when left out.
 */
export default function describeStatus(
  train: TrainStatus,
  config: TrainConfig,
  power: Power['state'] = 'on',
  locale?: string
): StatusDescription {
  const here = train.zone === null ? null : zoneName(config, train.zone)
  const atStation =
    train.zone !== null && (config.zones[train.zone - 1]?.station ?? false)
  const stopZone =
    train.mode === 'attract' ? nextStation(config, train.zone) : null
  const quiet = { nextStop: null, nextStopZone: null, problem: null }
  const ahead = {
    nextStop: stopZone === null ? null : zoneName(config, stopZone),
    nextStopZone: stopZone,
    problem: null,
  }

  if (power === 'off' || power === 'emergency_stop') {
    return {
      ...quiet,
      headline:
        power === 'off' ? 'Track power is off' : 'Everything is stopped',
      detail: 'Turn it on to run the train.',
      tone: 'problem',
      problem: 'power',
    }
  }
  if (train.state === 'stalled') {
    const next =
      train.next_zone === null ? null : zoneName(config, train.next_zone)
    return {
      ...quiet,
      headline: next
        ? `The train hasn't reached ${next}`
        : 'The train has stopped',
      detail: "Check it's on the rails.",
      tone: 'problem',
      problem: 'stall',
    }
  }
  if (train.finishing && train.state !== 'dwelling') {
    const park = parkingStation(config, train)
    return {
      ...quiet,
      nextStopZone: park,
      headline:
        park === null
          ? 'Finishing the show'
          : `Heading to ${zoneName(config, park)} to park`,
      detail: null,
      tone: 'moving',
    }
  }
  const detail = train.message
  switch (train.state) {
    case 'starting':
      return { ...ahead, headline: 'All aboard', detail, tone: 'moving' }
    case 'locating':
      return { ...quiet, headline: 'Finding the train', detail, tone: 'moving' }
    case 'approaching':
      return {
        ...quiet,
        nextStopZone: train.zone,
        headline: here ? `Arriving at ${here}` : 'Arriving',
        detail: detail ?? 'Stopping for passengers',
        tone: 'moving',
      }
    case 'dwelling':
      return {
        ...ahead,
        headline: here ? `Waiting at ${here}` : 'Waiting at the station',
        detail,
        tone: 'waiting',
      }
    case 'running': {
      if (train.mode === 'manual') {
        return { ...quiet, headline: 'Driving by hand', detail, tone: 'moving' }
      }
      const where = here
        ? `${atStation ? 'Leaving' : 'Passing'} ${here}`
        : 'On the move'
      return { ...ahead, headline: where, detail, tone: 'moving' }
    }
    case 'stopped':
      if (train.mode === 'manual' && train.speed > 0) {
        return { ...quiet, headline: 'Driving by hand', detail, tone: 'moving' }
      }
      return {
        ...quiet,
        headline: stoppedHeadline(train, config, locale),
        detail,
        tone: 'idle',
      }
  }
}
