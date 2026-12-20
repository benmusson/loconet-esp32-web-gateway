import { Icon } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useNow from '../../hooks/useNow'
import useTrain from '../../hooks/useTrain'
import departureSeconds from '../../utils/departureSeconds'
import describeStatus from '../../utils/describeStatus'
import showTimesText from '../../utils/showTimesText'
import SplitFlap from '../SplitFlap'
import TrainFacts from '../TrainFacts'
import './statusCard.css'

export interface StatusCardProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * The ticket, always the same height so nothing below it moves: where the train is in a big
 * headline, then its next stop (or what to do about a problem), then the countdown at a station
 * or the show times. Laps are in small print on wide screens.
 */
export default function StatusCard({ train, config }: StatusCardProps) {
  const trainAt = useTrain((state) => state.trainAt)
  const power = useTrain((state) => state.power.state)
  const now = useNow(train.departs_in_ms !== null)
  const status = describeStatus(train, config, power)
  const seconds = departureSeconds(train.departs_in_ms, trainAt, now)

  return (
    <section
      className="status-card"
      data-tone={status.tone}
      data-length={
        status.headline.length > 30
          ? 'longest'
          : status.headline.length > 22
            ? 'long'
            : undefined
      }
    >
      <p className="status-card-headline" aria-live="polite">
        {status.headline}
      </p>
      <p className="status-card-line">
        {status.problem ? (
          status.detail
        ) : status.nextStop ? (
          <>
            <Icon name="flag" size={17} />
            <span>
              Next stop <strong>{status.nextStop}</strong>
            </span>
          </>
        ) : (
          (status.detail ?? '')
        )}
      </p>
      {seconds !== null ? (
        <p className="status-card-line status-card-countdown">
          <span className="visually-hidden">
            {seconds > 0
              ? `Leaving in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`
              : 'Leaving now'}
          </span>
          <span className="status-card-countdown-face" aria-hidden>
            <Icon name="clock" size={17} />
            {seconds > 0 ? (
              <>
                Leaving in{' '}
                <SplitFlap
                  text={String(seconds)}
                  length={String(seconds).length}
                />{' '}
                s
              </>
            ) : (
              'Leaving now'
            )}
          </span>
        </p>
      ) : (
        <p className="status-card-line status-card-times">
          <Icon name="calendar" size={17} />
          <span>{showTimesText(config.schedule)}</span>
        </p>
      )}
      <div className="status-card-facts">
        <TrainFacts train={train} />
      </div>
    </section>
  )
}
