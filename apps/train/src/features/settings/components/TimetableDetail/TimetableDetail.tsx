/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'
import { List } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'
import type { FormErrors } from '../../../../utils/formErrors'

export interface TimetableDetailProps {
  timetable: TrainTimetable
  errors: FormErrors
  onChange: (timetable: TrainTimetable) => void
}

interface Setting {
  field: keyof TrainTimetable
  label?: string
  step?: number
  unit?: string
}

const SPEEDS: Setting[] = [
  { field: 'leisurely_speed', label: 'Leisurely' },
  { field: 'regular_speed', label: 'Regular' },
  { field: 'express_speed', label: 'Express' },
]

const PERCENT = { step: 5, unit: '%' }

const CHANCES: Setting[] = [
  { field: 'reverse_percent', ...PERCENT },
  { field: 'extra_laps_percent', ...PERCENT },
  { field: 'extra_laps_max' },
  { field: 'pace_percent', ...PERCENT },
]

/**
 * The timetable's fine tuning: the three speeds a trip can run at, and how often trips change
 * direction, take extra laps or run at another speed.
 */
export default function TimetableDetail({
  timetable,
  errors,
  onChange,
}: TimetableDetailProps) {
  const field = useFieldBinder(timetable, onChange, errors, 'timetable')
  const rows = (settings: Setting[]) =>
    settings.map(({ field: name, label, step, unit }) => (
      <StepperRow
        key={name}
        {...field.number(name, label)}
        step={step}
        unit={unit}
      />
    ))
  return (
    <>
      <List
        header="Speeds"
        footer="From 1 to 126, and no faster than the train's top speed."
      >
        {rows(SPEEDS)}
      </List>
      <List
        header="Chances"
        footer="How often a trip changes direction at a station, takes extra laps, or runs leisurely or express. Each happens only while it is switched on in the timetable."
      >
        {rows(CHANCES)}
      </List>
    </>
  )
}
