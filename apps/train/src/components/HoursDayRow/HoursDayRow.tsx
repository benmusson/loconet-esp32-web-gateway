/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainDay } from '@loconet-web-gateway/api'
import './hoursDayRow.css'

export interface HoursDayRowProps {
  name: string
  day: TrainDay
  error?: string
  onChange: (day: TrainDay) => void
}

interface TimeChipProps {
  label: string
  value: string
  invalid: boolean
  onChange: (value: string) => void
}

function TimeChip({ label, value, invalid, onChange }: TimeChipProps) {
  return (
    <input
      className="hours-day-time"
      type="time"
      aria-label={label}
      aria-invalid={invalid ? true : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

/**
 * One day of the opening hours as a list row: its name, and while it is on, its opening and
 * closing times to tap and change, with a switch at the end to turn the day on or off. A closing
 * time before the opening time says it is the next day.
 */
export default function HoursDayRow({
  name,
  day,
  error,
  onChange,
}: HoursDayRowProps) {
  const nextDay = day.close < day.open
  return (
    <li className="ui-row hours-day">
      <div className="ui-row-main">
        <span className="ui-row-body">
          <span className="ui-row-text">
            <span className="ui-row-label">{name}</span>
            {day.enabled ? (
              <span className="hours-day-times">
                <TimeChip
                  label={`${name} opens`}
                  value={day.open}
                  invalid={false}
                  onChange={(open) => onChange({ ...day, open })}
                />
                <span className="hours-day-to">to</span>
                <TimeChip
                  label={`${name} closes`}
                  value={day.close}
                  invalid={Boolean(error)}
                  onChange={(close) => onChange({ ...day, close })}
                />
                {nextDay && <span className="hours-day-to">next day</span>}
              </span>
            ) : (
              <span className="ui-row-detail">Closed</span>
            )}
            {error && <span className="ui-row-error">{error}</span>}
          </span>
          <button
            type="button"
            role="switch"
            className="hours-day-switch"
            aria-checked={day.enabled}
            aria-label={`Open on ${name}`}
            onClick={() => onChange({ ...day, enabled: !day.enabled })}
          >
            <span className="ui-switch-track" aria-hidden>
              <span className="ui-switch-thumb" />
            </span>
          </button>
        </span>
      </div>
    </li>
  )
}
