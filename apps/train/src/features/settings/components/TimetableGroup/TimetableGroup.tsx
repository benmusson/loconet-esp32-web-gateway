/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'
import { List, NavigationRow, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import { RANGES } from '../../../../utils/configLimits'
import type { ConfigErrors } from '../../../../utils/validateConfig'
import settingsPath from '../../utils/settingsPath'
import toggleChance, { type Chance } from '../../utils/toggleChance'

export interface TimetableGroupProps {
  timetable: TrainTimetable
  errors: ConfigErrors
  onChange: (timetable: TrainTimetable) => void
}

const VARIETY: { chance: Chance; label: string }[] = [
  { chance: 'reverse_percent', label: 'Sometimes run in reverse' },
  { chance: 'extra_laps_percent', label: 'Sometimes take extra laps' },
  { chance: 'pace_percent', label: 'Vary the speed' },
]

const WAIT_STEP = 5

/**
 * The everyday timetable choices: how long the train waits at stations and the kinds of variety
 * in its trips, with the speeds and chances one step further in.
 */
export default function TimetableGroup({
  timetable,
  errors,
  onChange,
}: TimetableGroupProps) {
  const finer = Object.keys(errors).some(
    (path) => path.startsWith('timetable.') && !path.includes('dwell')
  )
  return (
    <List
      header="Timetable"
      footer="Each wait at a station is a different length, somewhere in this range. Each trip is picked at random from what is switched on."
    >
      <StepperRow
        label="Shortest wait"
        value={timetable.dwell_min_s}
        range={RANGES.dwell}
        step={WAIT_STEP}
        unit="s"
        error={errors['timetable.dwell_min_s']}
        onValueChange={(dwell_min_s) => onChange({ ...timetable, dwell_min_s })}
      />
      <StepperRow
        label="Longest wait"
        value={timetable.dwell_max_s}
        range={RANGES.dwell}
        step={WAIT_STEP}
        unit="s"
        error={errors['timetable.dwell_max_s']}
        onValueChange={(dwell_max_s) => onChange({ ...timetable, dwell_max_s })}
      />
      {VARIETY.map(({ chance, label }) => (
        <SwitchRow
          key={chance}
          label={label}
          checked={timetable[chance] > 0}
          onCheckedChange={(on) =>
            onChange(toggleChance(timetable, chance, on))
          }
        />
      ))}
      <NavigationRow
        label="Speeds and chances"
        href={settingsPath('timetable', 'speeds')}
        error={finer ? 'Something here needs fixing.' : undefined}
      />
    </List>
  )
}
