import { Icon } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useNow from '../../hooks/useNow'
import useTrain from '../../hooks/useTrain'
import countdownFace from '../../utils/countdownFace'
import departureSeconds from '../../utils/departureSeconds'
import describeStatus from '../../utils/describeStatus'
import hoursText, { hoursNowText } from '../../utils/hoursText'
import tripsText from '../../utils/tripsText'
import SplitFlap from '../SplitFlap'
import TrainFacts from '../TrainFacts'
import './statusCard.css'

export interface StatusCardProps {
  train: TrainStatus
  config: TrainConfig
}

function headlineLength(headline: string): 'long' | 'longest' | undefined {
  if (headline.length > 30) return 'longest'
  return headline.length > 22 ? 'long' : undefined
}

/**
 * The ticket, always the same height so nothing below it moves: where the train is in a big
 * headline, then the station it stops at next (or what to do about a problem), then the
 * countdown while boarding, or the opening hours. The trips so far are in small print on wide
 * screens.
 */
export default function StatusCard({ train, config }: StatusCardProps) {
  const trainAt = useTrain((state) => state.trainAt)
  const power = useTrain((state) => state.power.state)
  const status = describeStatus(train, config, power)
  const departsInMs =
    train.state === 'boarding'
      ? (train.timetable[0]?.departs_in_ms ?? null)
      : null
  const now = useNow(departsInMs !== null)
  const seconds = departureSeconds(departsInMs, trainAt, now)
  const running = train.mode === 'timetable' && train.state !== 'stopped'
  const hours =
    running && !train.hours.open
      ? null
      : hoursNowText(config.hours, train.hours.open, train.time)
  const footnote =
    hours ??
    (config.hours.enabled ? hoursText(config.hours) : tripsText(train.trips))

  return (
    <section
      className="status-card"
      data-tone={status.tone}
      data-length={headlineLength(status.headline)}
    >
      <p className="status-card-headline" aria-live="polite">
        {status.headline}
      </p>
      {status.problem || !status.nextStop ? (
        <p className="status-card-line">{status.detail}</p>
      ) : (
        <p className="status-card-line">
          <Icon name="flag" size={17} />
          <span>
            Next stop <strong>{status.nextStop}</strong>
          </span>
        </p>
      )}
      {seconds !== null ? (
        <p className="status-card-line status-card-countdown">
          <span className="visually-hidden">
            {seconds > 0
              ? `Departs in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`
              : 'Departing now'}
          </span>
          <span className="status-card-countdown-face" aria-hidden>
            <Icon name="clock" size={17} />
            {seconds > 0 ? (
              <>
                Departs in{' '}
                <SplitFlap
                  text={countdownFace(seconds)}
                  length={countdownFace(seconds).length}
                />
                {seconds < 60 && ' s'}
              </>
            ) : (
              'Departing now'
            )}
          </span>
        </p>
      ) : (
        <p className="status-card-line status-card-times">
          <Icon name="calendar" size={17} />
          <span>{footnote}</span>
        </p>
      )}
      <div className="status-card-facts">
        <TrainFacts train={train} />
      </div>
    </section>
  )
}
