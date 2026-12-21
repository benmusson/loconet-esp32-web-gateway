/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'

import NumberField from '../../../../components/NumberField'
import { RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'

export interface TimetableSpeedsProps {
  timetable: TrainTimetable
  errors: ConfigErrors
  onChange: (timetable: TrainTimetable) => void
}

const SPEEDS = [
  { field: 'leisurely_speed', label: 'Leisurely' },
  { field: 'regular_speed', label: 'Regular' },
  { field: 'express_speed', label: 'Express' },
] as const

/**
 * The three speeds a trip can run at, from 1 to 126.
 */
export default function TimetableSpeeds({
  timetable,
  errors,
  onChange,
}: TimetableSpeedsProps) {
  return (
    <div className="field-row">
      {SPEEDS.map(({ field, label }) => (
        <NumberField
          key={field}
          label={label}
          value={timetable[field]}
          {...RANGES.tripSpeed}
          error={errors[`timetable.${field}`]}
          onValueChange={(speed) => onChange({ ...timetable, [field]: speed })}
        />
      ))}
    </div>
  )
}
