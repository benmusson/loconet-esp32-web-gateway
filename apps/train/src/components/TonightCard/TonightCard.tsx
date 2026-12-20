import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { formatDuration } from '@loconet-gateway/common'

import arrivalText from '../../utils/arrivalText'
import showTimesText from '../../utils/showTimesText'
import upcomingStops from '../../utils/upcomingStops'
import './tonightCard.css'

export interface TonightCardProps {
  train: TrainStatus
  config: TrainConfig
}

function showRunning(train: TrainStatus): boolean {
  return (
    train.mode === 'attract' &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
  )
}

/**
 * Tonight's timetable under the ticket on wide screens: the next few stops with rough times
 * while the show runs, the laps so far with the last and best lap, and the show window.
 */
export default function TonightCard({ train, config }: TonightCardProps) {
  const stops = showRunning(train) ? upcomingStops(train, config) : []
  const laps = [
    `${train.laps} ${train.laps === 1 ? 'lap' : 'laps'}`,
    train.last_lap_ms !== null && `last ${formatDuration(train.last_lap_ms)}`,
    train.best_lap_ms !== null && `best ${formatDuration(train.best_lap_ms)}`,
  ].filter(Boolean)

  return (
    <section className="tonight" aria-label="Tonight">
      <h2 className="tonight-title">Tonight</h2>
      {stops.length > 0 && (
        <ol className="tonight-stops">
          {stops.map((stop) => (
            <li
              key={stop.zone}
              data-next={stop.next || undefined}
              data-station={stop.station || undefined}
            >
              <span className="tonight-stop-name">
                {stop.name}
                {stop.next && <span className="tonight-next">Next stop</span>}
              </span>
              {stop.inMs !== null && (
                <span className="tonight-stop-time">
                  {arrivalText(stop.inMs)}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      <p className="tonight-line">{laps.join(' · ')}</p>
      <p className="tonight-line">{showTimesText(config.schedule)}</p>
    </section>
  )
}
