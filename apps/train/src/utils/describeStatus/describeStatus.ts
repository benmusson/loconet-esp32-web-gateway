import type {
  Power,
  TrainConfig,
  TrainProblem,
  TrainStatus,
} from '@loconet-gateway/api'
import isPowered from '../isPowered'
import nextStation from '../nextStation'
import parkingStation from '../parkingStation'
import showStartText from '../showStartText'
import zoneName from '../zoneName'

export type StatusTone = 'idle' | 'moving' | 'waiting' | 'problem'
export type StatusProblem = 'power' | 'stall' | 'help' | null

export interface StatusDescription {
  headline: string
  detail: string | null
  nextStop: string | null
  nextStopZone: number | null
  tone: StatusTone
  problem: StatusProblem
}

function stoppedStory(
  train: TrainStatus,
  config: TrainConfig,
  locale?: string
): { headline: string; detail: string | null } {
  const waitingForShow = train.show.scheduled && !train.show.active
  const showStarts = showStartText(config.schedule, train.time, locale)
  const zone = train.zone === null ? null : config.zones[train.zone - 1]
  if (zone?.station) {
    return train.show.active
      ? { headline: `Parked at ${zone.name}`, detail: null }
      : {
          headline: `All tucked in at ${zone.name}`,
          detail: waitingForShow ? showStarts : null,
        }
  }
  if (waitingForShow) return { headline: showStarts, detail: null }
  if (zone) {
    return {
      headline: `Stopped near ${zoneName(config, train.zone ?? 0)}`,
      detail: null,
    }
  }
  return { headline: 'Ready for the show', detail: null }
}

const HELP: Partial<
  Record<NonNullable<TrainProblem>, { headline: string; detail: string }>
> = {
  not_found: {
    headline: "We can't find the train",
    detail: "Check it's on the rails, then tap Try again.",
  },
  no_control: {
    headline: "The train won't answer",
    detail: 'Check its number in Settings.',
  },
  taken_over: {
    headline: 'Someone else took the controls',
    detail: 'Start the show to take them back.',
  },
}

/**
 * The train's state in plain words for the ticket, telling one story: where the train is now in
 * the headline (`Passing Church`, `Waiting at Station`), the next station it will stop at, and a
 * tone for colouring. Track power that is off and a stalled train come first, with what to do, worded from the
 * gateway's `problem` rather than its message.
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
  const quiet = {
    nextStop: null,
    nextStopZone: null,
    problem: null,
    detail: null,
  }
  const ahead = {
    nextStop: stopZone === null ? null : zoneName(config, stopZone),
    nextStopZone: stopZone,
    problem: null,
    detail: null,
  }

  const powerOff = !isPowered(power)
  if (train.problem === 'power_off' && train.state === 'stalled') {
    return {
      ...quiet,
      headline: 'The power went off',
      detail: powerOff
        ? 'Turn it on, then tap Try again.'
        : 'It is back on. Tap Try again.',
      tone: 'problem',
      problem: 'power',
    }
  }
  if (powerOff) {
    return {
      ...quiet,
      headline:
        power === 'off' ? 'Track power is off' : 'Everything is stopped',
      detail: 'Turn it on to run the train.',
      tone: 'problem',
      problem: 'power',
    }
  }
  const help = train.problem === null ? undefined : HELP[train.problem]
  if (help && (train.state === 'stalled' || train.state === 'stopped')) {
    return { ...quiet, ...help, tone: 'problem', problem: 'help' }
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
  switch (train.state) {
    case 'starting':
      return { ...ahead, headline: 'All aboard', tone: 'moving' }
    case 'locating':
      return { ...quiet, headline: 'Finding the train', tone: 'moving' }
    case 'approaching':
      return {
        ...quiet,
        nextStopZone: train.zone,
        headline: here ? `Arriving at ${here}` : 'Arriving',
        detail: 'Stopping for passengers',
        tone: 'moving',
      }
    case 'dwelling':
      return {
        ...ahead,
        headline: here ? `Waiting at ${here}` : 'Waiting at the station',
        tone: 'waiting',
      }
    case 'running': {
      if (train.mode === 'manual') {
        return { ...quiet, headline: 'Driving by hand', tone: 'moving' }
      }
      const where = here
        ? `${atStation ? 'Leaving' : 'Passing'} ${here}`
        : 'On the move'
      return { ...ahead, headline: where, tone: 'moving' }
    }
    case 'stopped':
      if (train.mode === 'manual' && train.speed > 0) {
        return { ...quiet, headline: 'Driving by hand', tone: 'moving' }
      }
      return {
        ...quiet,
        ...stoppedStory(train, config, locale),
        tone: 'idle',
      }
  }
}
