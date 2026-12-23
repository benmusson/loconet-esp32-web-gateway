/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsNightLife } from '@loconet-web-gateway/api'
import { FieldRow, List, SwitchRow, TimeField } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'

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
  const field = useFieldBinder(
    nightLife,
    onChange,
    errors,
    'moments.night_life'
  )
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
          <FieldRow label="Until" error={field.error('until')}>
            <TimeField
              label="Night life until"
              value={nightLife.until}
              onChange={(until) => onChange({ ...nightLife, until })}
            />
          </FieldRow>
          <StepperRow
            {...field.number('every_min')}
            step={EVERY_STEP}
            unit="min"
          />
          <StepperRow {...field.number('stay_min')} unit="min" />
        </>
      )}
    </List>
  )
}
