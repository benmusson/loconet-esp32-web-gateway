import { Card } from '@esp32-web/ui'
import type { TrainStatus } from '@loconet-gateway/api'

import Stat from '../../components/Stat'
import useGateway from '../../hooks/useGateway'
import useHistorySince from '../../hooks/useHistorySince'
import formatSpan from '../../utils/formatSpan'
import formatTimeOfDay from '../../utils/formatTimeOfDay'
import type { Lap } from '../../utils/lapTimes'
import lastLapMs from '../../utils/lastLapMs'

const LAPS_SHOWN = 8

export interface LapTimesProps {
  laps: Lap[]
  train: TrainStatus
}

/**
 * Lap times: best, average and last as the gateway measured them since it started, falling back to
 * laps this browser timed, and the recent laps as bars labelled with the time they started.
 */
export default function LapTimes({ laps, train }: LapTimesProps) {
  const since = useHistorySince()
  const clockOffset = useGateway((state) => state.clockOffset) ?? 0
  const durations = laps.map((lap) => lap.duration)
  const pageBest = durations.length > 0 ? Math.min(...durations) : null
  const best = train.best_lap_ms ?? pageBest
  const average =
    train.average_lap_ms ??
    (durations.length > 0
      ? durations.reduce((sum, duration) => sum + duration, 0) /
        durations.length
      : null)
  const last = lastLapMs(train, laps)
  const fromGateway = train.best_lap_ms != null
  const recent = laps.slice(-LAPS_SHOWN)
  const longest = Math.max(1, ...recent.map((lap) => lap.duration))

  return (
    <Card
      title="Laps"
      description={`From one entry into zone 1 to the next.${since ? (fromGateway ? ` Recent laps since ${since}.` : ` Figures since ${since}.`) : ''}`}
    >
      <div className="stat-grid lap-summary">
        <Stat label="Best" value={best === null ? '–' : formatSpan(best)} />
        <Stat
          label="Average"
          value={average === null ? '–' : formatSpan(average)}
        />
        <Stat label="Last" value={last === null ? '–' : formatSpan(last)} />
      </div>
      {recent.length === 0 ? (
        <p className="muted lap-empty">
          A lap is timed once the train has been round once.
        </p>
      ) : (
        <ol className="lap-bars">
          {recent.map((lap) => (
            <li
              key={lap.start}
              data-best={lap.duration === pageBest || undefined}
            >
              <span className="lap-number mono">
                {formatTimeOfDay(lap.start + clockOffset)}
              </span>
              <span className="lap-bar">
                <span style={{ width: `${(lap.duration / longest) * 100}%` }} />
              </span>
              <span className="lap-time mono">{formatSpan(lap.duration)}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
