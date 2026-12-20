import { Card } from '@esp32-web/ui'

import Stat from '../../components/Stat'
import formatSpan from '../../utils/formatSpan'
import type { Lap } from '../../utils/lapTimes'

const LAPS_SHOWN = 8

/**
 * Lap times since this page opened: best, average and last, and the recent laps as bars.
 */
export default function LapTimes({ laps }: { laps: Lap[] }) {
  const durations = laps.map((lap) => lap.duration)
  const best = durations.length > 0 ? Math.min(...durations) : null
  const average =
    durations.length > 0
      ? durations.reduce((sum, duration) => sum + duration, 0) /
        durations.length
      : null
  const recent = laps.slice(-LAPS_SHOWN)
  const longest = Math.max(1, ...recent.map((lap) => lap.duration))
  const first = laps.length - recent.length + 1

  return (
    <Card title="Laps" description="From one entry into zone 1 to the next.">
      <div className="stat-grid lap-summary">
        <Stat label="Best" value={best === null ? '–' : formatSpan(best)} />
        <Stat
          label="Average"
          value={average === null ? '–' : formatSpan(average)}
        />
        <Stat
          label="Last"
          value={laps.length === 0 ? '–' : formatSpan(durations.at(-1) ?? 0)}
        />
      </div>
      {recent.length === 0 ? (
        <p className="muted lap-empty">
          A lap is timed once the train has been round once.
        </p>
      ) : (
        <ol className="lap-bars" start={first}>
          {recent.map((lap, index) => (
            <li key={lap.start} data-best={lap.duration === best || undefined}>
              <span className="lap-number">Lap {first + index}</span>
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
