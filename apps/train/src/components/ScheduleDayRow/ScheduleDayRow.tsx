/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainDay } from '@loconet-web-gateway/api'
import { Switch, TimeField } from '@loconet-web-gateway/ui'
import './scheduleDayRow.css'

export interface ScheduleDayRowProps {
  name: string
  day: TrainDay
  error?: string
  onChange: (day: TrainDay) => void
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
                <TimeField
                  label={`${name} start`}
                  value={day.start}
                  onChange={(start) => onChange({ ...day, start })}
                />
                <span className="schedule-day-to">to</span>
                <TimeField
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
          <Switch
            className="schedule-day-switch"
            label={`${name} enabled`}
            checked={day.enabled}
            onCheckedChange={(enabled) => onChange({ ...day, enabled })}
          />
        </span>
      </div>
    </li>
  )
}
