/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainTimetable } from '@loconet-web-gateway/api'
import { Card, Switch } from '@loconet-web-gateway/ui'

import NumberField from '../../../../components/NumberField'
import { RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'
import toggleChance, { type Chance } from '../../utils/toggleChance'
import TimetableOdds from '../TimetableOdds'
import TimetableSpeeds from '../TimetableSpeeds'
import './timetableEditor.css'

export interface TimetableEditorProps {
  timetable: TrainTimetable
  errors: ConfigErrors
  onChange: (timetable: TrainTimetable) => void
}

const VARIETY: { chance: Chance; label: string }[] = [
  { chance: 'reverse_percent', label: 'Sometimes run in reverse' },
  { chance: 'extra_laps_percent', label: 'Sometimes take extra laps' },
  { chance: 'pace_percent', label: 'Vary the speed' },
]

/**
 * The timetable: how long the train waits at stations, the kinds of variety in its trips, and
 * its three speeds, with the chances behind the variety folded away.
 */
export default function TimetableEditor({
  timetable,
  errors,
  onChange,
}: TimetableEditorProps) {
  return (
    <>
      <Card
        title="Wait at stations"
        description="Each wait is a different length, somewhere in this range."
      >
        <div className="field-row">
          <NumberField
            label="Shortest wait, seconds"
            value={timetable.dwell_min_s}
            {...RANGES.dwell}
            error={errors['timetable.dwell_min_s']}
            onValueChange={(dwell_min_s) =>
              onChange({ ...timetable, dwell_min_s })
            }
          />
          <NumberField
            label="Longest wait, seconds"
            value={timetable.dwell_max_s}
            {...RANGES.dwell}
            error={errors['timetable.dwell_max_s']}
            onValueChange={(dwell_max_s) =>
              onChange({ ...timetable, dwell_max_s })
            }
          />
        </div>
      </Card>
      <Card
        title="Trips"
        description="Each trip is picked at random from what is switched on here."
      >
        <div className="timetable-variety">
          {VARIETY.map(({ chance, label }) => (
            <Switch
              key={chance}
              label={label}
              checked={timetable[chance] > 0}
              onCheckedChange={(on) =>
                onChange(toggleChance(timetable, chance, on))
              }
            />
          ))}
        </div>
        <TimetableOdds
          timetable={timetable}
          errors={errors}
          onChange={onChange}
        />
      </Card>
      <Card
        title="Speeds"
        description="From 1 to 126, and no faster than the top speed."
      >
        <TimetableSpeeds
          timetable={timetable}
          errors={errors}
          onChange={onChange}
        />
      </Card>
    </>
  )
}
