/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'
import { List } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import { RANGES, type Range } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface TimetableDetailProps {
  timetable: TrainTimetable
  errors: ConfigErrors
  onChange: (timetable: TrainTimetable) => void
}

interface Setting {
  field: keyof TrainTimetable
  label: string
  range: Range
  step?: number
  unit?: string
}

const SPEEDS: Setting[] = [
  { field: 'leisurely_speed', label: 'Leisurely', range: RANGES.tripSpeed },
  { field: 'regular_speed', label: 'Regular', range: RANGES.tripSpeed },
  { field: 'express_speed', label: 'Express', range: RANGES.tripSpeed },
]

const PERCENT = { range: RANGES.percent, step: 5, unit: '%' }

const CHANCES: Setting[] = [
  { field: 'reverse_percent', label: 'Changing direction', ...PERCENT },
  { field: 'extra_laps_percent', label: 'Extra laps', ...PERCENT },
  {
    field: 'extra_laps_max',
    label: 'Most extra laps',
    range: RANGES.extraLaps,
  },
  { field: 'pace_percent', label: 'Leisurely or express', ...PERCENT },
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
  const rows = (settings: Setting[]) =>
    settings.map(({ field, label, range, step, unit }) => (
      <StepperRow
        key={field}
        label={label}
        value={timetable[field]}
        range={range}
        step={step}
        unit={unit}
        error={errors[`timetable.${field}`]}
        onValueChange={(value) => onChange({ ...timetable, [field]: value })}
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
