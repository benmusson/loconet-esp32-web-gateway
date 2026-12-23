/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainTimetable } from '@loconet-web-gateway/api'
import { List, NavigationRow, SwitchRow } from '@loconet-web-gateway/ui'
import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'
import errorsUnder, { needsFixing } from '../../../../utils/errorsUnder'
import type { FormErrors } from '../../../../utils/formErrors'
import settingsPath from '../../utils/settingsPath'
import toggleChance, { type Chance } from '../../utils/toggleChance'

export interface TimetableGroupProps {
  timetable: TrainTimetable
  errors: FormErrors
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
  const field = useFieldBinder(timetable, onChange, errors, 'timetable')
  const {
    'timetable.dwell_min_s': shortest,
    'timetable.dwell_max_s': longest,
    ...finer
  } = errorsUnder(errors, 'timetable.')
  return (
    <List
      header="Timetable"
      footer="Each wait at a station is a different length, somewhere in this range. Each trip is picked at random from what is switched on."
    >
      <StepperRow {...field.number('dwell_min_s')} step={WAIT_STEP} unit="s" />
      <StepperRow {...field.number('dwell_max_s')} step={WAIT_STEP} unit="s" />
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
        error={needsFixing(finer)}
      />
    </List>
  )
}
