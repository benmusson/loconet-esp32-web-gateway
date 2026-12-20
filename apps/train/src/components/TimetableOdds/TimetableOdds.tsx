import type { TrainTimetable } from '@loconet-gateway/api'

import type { ConfigErrors } from '../../utils/validateConfig'
import NumberField from '../NumberField'

export interface TimetableOddsProps {
  timetable: TrainTimetable
  errors: ConfigErrors
  onChange: (timetable: TrainTimetable) => void
}

const FIELDS = [
  {
    field: 'reverse_percent',
    label: 'Chance of changing direction, %',
    min: 0,
    max: 100,
  },
  {
    field: 'extra_laps_percent',
    label: 'Chance of extra laps, %',
    min: 0,
    max: 100,
  },
  { field: 'extra_laps_max', label: 'Most extra laps', min: 1, max: 3 },
  {
    field: 'pace_percent',
    label: 'Chance of leisurely or express, %',
    min: 0,
    max: 100,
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
        {FIELDS.map(({ field, label, min, max }) => (
          <NumberField
            key={field}
            label={label}
            value={timetable[field]}
            min={min}
            max={max}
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
