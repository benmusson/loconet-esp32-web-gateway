/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainSchedule } from '@loconet-web-gateway/api'
import { WEEKDAYS, weekdayName } from '@loconet-web-gateway/common'
import { ActionRow, List, SwitchRow } from '@loconet-web-gateway/ui'
import errorsUnder from '../../utils/errorsUnder'
import type { FormErrors } from '../../utils/formErrors'
import replaceAt from '../../utils/replaceAt'
import sameTimesEveryDay from '../../utils/sameTimesEveryDay'
import ScheduleDayRow from '../ScheduleDayRow'

export interface ScheduleGroupProps {
  schedule: TrainSchedule
  errors: FormErrors
  header?: string
  onChange: (schedule: TrainSchedule) => void
}

function hasDayErrors(errors: FormErrors): boolean {
  return Object.keys(errorsUnder(errors, 'schedule.days.')).length > 0
}

function isSameEveryDay(schedule: TrainSchedule): boolean {
  const [first] = schedule.days
  return schedule.days.every(
    (day) => day.enabled && day.start === first.start && day.stop === first.stop
  )
}

/**
 * The train's schedule as a list: a switch to run on a schedule, then, while it is on, each day
 * from Monday with its own start and stop times and a switch, and a way to give every day the
 * same times. The times are in the time zone set with the clock.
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
            <ActionRow
              label="Same times every day"
              onClick={() => onChange(sameTimesEveryDay(schedule))}
            />
          )}
        </>
      )}
    </List>
  )
}
