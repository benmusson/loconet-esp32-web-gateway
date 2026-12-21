/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainSchedule } from '@loconet-web-gateway/api'
import { WEEKDAYS, weekdayName } from '@loconet-web-gateway/common'
import { List, Row, SwitchRow } from '@loconet-web-gateway/ui'

import replaceAt from '../../utils/replaceAt'
import sameTimesEveryDay from '../../utils/sameTimesEveryDay'
import timeZoneChoices from '../../utils/timeZoneChoices'
import type { ConfigErrors } from '../../utils/validateConfig'
import ScheduleDayRow from '../ScheduleDayRow'

export interface ScheduleGroupProps {
  schedule: TrainSchedule
  errors: ConfigErrors
  header?: string
  onChange: (schedule: TrainSchedule) => void
}

function hasDayErrors(errors: ConfigErrors): boolean {
  return Object.keys(errors).some(
    (path) => path.startsWith('schedule.days.') || path === 'schedule.time_zone'
  )
}

function isSameEveryDay(schedule: TrainSchedule): boolean {
  const [first] = schedule.days
  return schedule.days.every(
    (day) => day.enabled && day.start === first.start && day.stop === first.stop
  )
}

/**
 * The train's schedule as a list: a switch to run on a schedule, then, while it is on, each day
 * from Monday with its own start and stop times and a switch, a way to give every day the same
 * times, and the time zone.
 */
export default function ScheduleGroup({
  schedule,
  errors,
  header,
  onChange,
}: ScheduleGroupProps) {
  const shown = schedule.enabled || hasDayErrors(errors)
  const dayError = (index: number) =>
    errors[`schedule.days.${index}.start`] ??
    errors[`schedule.days.${index}.stop`]
  return (
    <List
      header={header}
      footer="On each enabled day, the train starts at the start time and finishes at the next station at the stop time. A stop time before the start time is after midnight."
    >
      <SwitchRow
        label="Run on a schedule"
        checked={schedule.enabled}
        onCheckedChange={(enabled) => onChange({ ...schedule, enabled })}
      />
      {shown && (
        <>
          {WEEKDAYS.map((weekday, index) => (
            <ScheduleDayRow
              key={weekday}
              name={weekdayName(weekday)}
              day={schedule.days[index]}
              error={dayError(index)}
              onChange={(day) =>
                onChange({
                  ...schedule,
                  days: replaceAt(schedule.days, index, day),
                })
              }
            />
          ))}
          {!isSameEveryDay(schedule) && (
            <Row
              label="Same times every day"
              tone="accent"
              onClick={() => onChange(sameTimesEveryDay(schedule))}
            />
          )}
          <Row label="Time zone" field error={errors['schedule.time_zone']}>
            <select
              className="ui-row-select"
              value={schedule.time_zone}
              onChange={(event) =>
                onChange({ ...schedule, time_zone: event.target.value })
              }
            >
              {timeZoneChoices(schedule.time_zone).map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </select>
          </Row>
        </>
      )}
    </List>
  )
}
