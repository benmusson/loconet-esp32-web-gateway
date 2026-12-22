/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsNightLife } from '@loconet-web-gateway/api'
import { FieldRow, List, SwitchRow, TimeField } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import momentRanges from '../../utils/momentRanges'

export interface NightLifeGroupProps {
  nightLife: LightsNightLife
  errors: Record<string, string>
  onChange: (nightLife: LightsNightLife) => void
}

const EVERY_STEP = 5

/** Night life: whether a dark building lights now and then after Lights out, until when, how often and how long. */
export default function NightLifeGroup({
  nightLife,
  errors,
  onChange,
}: NightLifeGroupProps) {
  return (
    <List
      header="Night life"
      footer="After Lights out, a dark building lights for a few minutes now and then, as if someone got up."
    >
      <SwitchRow
        label="Enable"
        checked={nightLife.enabled}
        onCheckedChange={(enabled) => onChange({ ...nightLife, enabled })}
      />
      {nightLife.enabled && (
        <>
          <FieldRow label="Until" error={errors['moments.night_life.until']}>
            <TimeField
              label="Night life until"
              value={nightLife.until}
              onChange={(until) => onChange({ ...nightLife, until })}
            />
          </FieldRow>
          <StepperRow
            label="About every"
            value={nightLife.every_min}
            range={momentRanges.nightEvery}
            step={EVERY_STEP}
            unit="min"
            error={errors['moments.night_life.every_min']}
            onValueChange={(every_min) => onChange({ ...nightLife, every_min })}
          />
          <StepperRow
            label="Stays lit"
            value={nightLife.stay_min}
            range={momentRanges.nightStay}
            unit="min"
            error={errors['moments.night_life.stay_min']}
            onValueChange={(stay_min) => onChange({ ...nightLife, stay_min })}
          />
        </>
      )}
    </List>
  )
}
