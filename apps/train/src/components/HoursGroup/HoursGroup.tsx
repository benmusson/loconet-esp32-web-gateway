/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours } from '@loconet-web-gateway/api'
import { WEEKDAYS, weekdayName } from '@loconet-web-gateway/common'
import { List, Row, SwitchRow } from '@loconet-web-gateway/ui'

import replaceAt from '../../utils/replaceAt'
import sameHoursEveryDay from '../../utils/sameHoursEveryDay'
import timeZoneChoices from '../../utils/timeZoneChoices'
import type { ConfigErrors } from '../../utils/validateConfig'
import HoursDayRow from '../HoursDayRow'

export interface HoursGroupProps {
  hours: TrainHours
  errors: ConfigErrors
  header?: string
  onChange: (hours: TrainHours) => void
}

function hasDayErrors(errors: ConfigErrors): boolean {
  return Object.keys(errors).some(
    (path) => path.startsWith('hours.days.') || path === 'hours.time_zone'
  )
}

function isSameEveryDay(hours: TrainHours): boolean {
  const [first] = hours.days
  return hours.days.every(
    (day) => day.enabled && day.open === first.open && day.close === first.close
  )
}

/**
 * The station's opening hours as a list: a switch to run on a schedule, then, while it is on,
 * each day from Monday with its own times and a switch, a way to give every day the same hours,
 * and the time zone.
 */
export default function HoursGroup({
  hours,
  errors,
  header,
  onChange,
}: HoursGroupProps) {
  const shown = hours.enabled || hasDayErrors(errors)
  const dayError = (index: number) =>
    errors[`hours.days.${index}.open`] ?? errors[`hours.days.${index}.close`]
  return (
    <List
      header={header}
      footer="On each day that is on, the train starts at opening time and finishes at the next station at closing time. A closing time before the opening time is after midnight."
    >
      <SwitchRow
        label="Run on a schedule"
        checked={hours.enabled}
        onCheckedChange={(enabled) => onChange({ ...hours, enabled })}
      />
      {shown && (
        <>
          {WEEKDAYS.map((weekday, index) => (
            <HoursDayRow
              key={weekday}
              name={weekdayName(weekday)}
              day={hours.days[index]}
              error={dayError(index)}
              onChange={(day) =>
                onChange({ ...hours, days: replaceAt(hours.days, index, day) })
              }
            />
          ))}
          {!isSameEveryDay(hours) && (
            <Row
              label="Same hours every day"
              tone="accent"
              onClick={() => onChange(sameHoursEveryDay(hours))}
            />
          )}
          <Row label="Time zone" field error={errors['hours.time_zone']}>
            <select
              className="ui-row-select"
              value={hours.time_zone}
              onChange={(event) =>
                onChange({ ...hours, time_zone: event.target.value })
              }
            >
              {timeZoneChoices(hours.time_zone).map((choice) => (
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
