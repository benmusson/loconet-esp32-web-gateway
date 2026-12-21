/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'

import NumberField from '../../../../components/NumberField'
import { RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface TimetableOddsProps {
  timetable: TrainTimetable
  errors: ConfigErrors
  onChange: (timetable: TrainTimetable) => void
}

const FIELDS = [
  {
    field: 'reverse_percent',
    label: 'Chance of changing direction, %',
    range: RANGES.percent,
  },
  {
    field: 'extra_laps_percent',
    label: 'Chance of extra laps, %',
    range: RANGES.percent,
  },
  {
    field: 'extra_laps_max',
    label: 'Most extra laps',
    range: RANGES.extraLaps,
  },
  {
    field: 'pace_percent',
    label: 'Chance of leisurely or express, %',
    range: RANGES.percent,
  },
] as const

/**
 * The chances behind the timetable's variety, for fine tuning: how often the train changes direction
 * at a station, takes extra laps and runs at another speed, and the most extra laps it takes.
 */
export default function TimetableOdds({
  timetable,
  errors,
  onChange,
}: TimetableOddsProps) {
  return (
    <details className="timetable-odds">
      <summary>Fine tuning</summary>
      <div className="field-row">
        {FIELDS.map(({ field, label, range }) => (
          <NumberField
            key={field}
            label={label}
            value={timetable[field]}
            {...range}
            error={errors[`timetable.${field}`]}
            onValueChange={(value) =>
              onChange({ ...timetable, [field]: value })
            }
          />
        ))}
      </div>
    </details>
  )
}
