import { Icon } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useNow from '../../hooks/useNow'
import useTrain from '../../hooks/useTrain'
import departureSeconds from '../../utils/departureSeconds'
import describeStatus from '../../utils/describeStatus'
import SplitFlap from '../SplitFlap'
import TrainFacts from '../TrainFacts'
import './statusCard.css'

export interface StatusCardProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * The ticket: what the train is doing in a big headline, then either a split-flap countdown while
 * it waits at a station or the next stop. Laps and show times show on wide screens.
 */
export default function StatusCard({ train, config }: StatusCardProps) {
  const trainAt = useTrain((state) => state.trainAt)
  const now = useNow(train.departs_in_ms !== null)
  const status = describeStatus(train, config)
  const seconds = departureSeconds(train.departs_in_ms, trainAt, now)
  const nextIsStop =
    train.next_zone !== null &&
    config.zones[train.next_zone - 1]?.name === status.nextStop
  const showNext =
    status.nextStop !== null &&
    train.state !== 'dwelling' &&
    train.state !== 'approaching' &&
    !train.finishing &&
    !nextIsStop

  return (
    <section className="status-card" data-tone={status.tone}>
      <p className="status-card-headline" aria-live="polite">
        {status.headline}
      </p>
      {seconds !== null && (
        <p className="status-card-countdown">
          <span className="visually-hidden">
            {seconds > 0 ? `Leaving in ${seconds} seconds` : 'Leaving now'}
          </span>
          <span className="status-card-countdown-face" aria-hidden>
            <Icon name="clock" size={18} />
            {seconds > 0 ? (
              <>
                Leaving in{' '}
                <SplitFlap text={String(seconds).padStart(2, ' ')} length={2} />{' '}
                s
              </>
            ) : (
              'Leaving now'
            )}
          </span>
        </p>
      )}
      {showNext && (
        <p className="status-card-next">
          <Icon name="flag" size={18} />
          Next stop: <strong>{status.nextStop}</strong>
        </p>
      )}
      {status.detail && <p className="status-card-detail">{status.detail}</p>}
      <div className="status-card-facts">
        <TrainFacts train={train} config={config} />
      </div>
    </section>
  )
}
