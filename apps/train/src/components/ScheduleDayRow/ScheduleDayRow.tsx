/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainDay } from '@loconet-web-gateway/api'
import './scheduleDayRow.css'

export interface ScheduleDayRowProps {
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
      className="schedule-day-time"
      type="time"
      aria-label={label}
      aria-invalid={invalid ? true : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

/**
 * One day of the schedule as a list row: its name, and while it is enabled, its start and stop
 * times to tap and change, with a switch at the end to enable or disable the day. A stop time
 * before the start time says it is the next day.
 */
export default function ScheduleDayRow({
  name,
  day,
  error,
  onChange,
}: ScheduleDayRowProps) {
  const nextDay = day.stop < day.start
  return (
    <li className="ui-row schedule-day">
      <div className="ui-row-main">
        <span className="ui-row-body">
          <span className="ui-row-text">
            <span className="ui-row-label">{name}</span>
            {day.enabled ? (
              <span className="schedule-day-times">
                <TimeChip
                  label={`${name} start`}
                  value={day.start}
                  invalid={false}
                  onChange={(start) => onChange({ ...day, start })}
                />
                <span className="schedule-day-to">to</span>
                <TimeChip
                  label={`${name} stop`}
                  value={day.stop}
                  invalid={Boolean(error)}
                  onChange={(stop) => onChange({ ...day, stop })}
                />
                {nextDay && <span className="schedule-day-to">next day</span>}
              </span>
            ) : (
              <span className="ui-row-detail">Disabled</span>
            )}
            {error && <span className="ui-row-error">{error}</span>}
          </span>
          <button
            type="button"
            role="switch"
            className="schedule-day-switch"
            aria-checked={day.enabled}
            aria-label={`${name} enabled`}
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
