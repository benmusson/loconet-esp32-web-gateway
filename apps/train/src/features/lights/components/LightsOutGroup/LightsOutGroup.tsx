/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsOut } from '@loconet-web-gateway/api'
import { FieldRow, List, SwitchRow, TimeField } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'

export interface LightsOutGroupProps {
  lightsOut: LightsOut
  errors: Record<string, string>
  onChange: (lightsOut: LightsOut) => void
}

const GAP_STEP = 5

/** Lights out: whether the lit buildings go dark one at a time late at night, when, and the pause between them. */
export default function LightsOutGroup({
  lightsOut,
  errors,
  onChange,
}: LightsOutGroupProps) {
  const field = useFieldBinder(
    lightsOut,
    onChange,
    errors,
    'moments.lights_out'
  )
  return (
    <List
      header="Lights out"
      footer="The lit buildings go dark one at a time in a random order."
    >
      <SwitchRow
        label="Enable"
        checked={lightsOut.enabled}
        onCheckedChange={(enabled) => onChange({ ...lightsOut, enabled })}
      />
      {lightsOut.enabled && (
        <>
          <FieldRow label="Time" error={field.error('time')}>
            <TimeField
              label="Lights out time"
              value={lightsOut.time}
              onChange={(time) => onChange({ ...lightsOut, time })}
            />
          </FieldRow>
          <StepperRow {...field.number('gap_s')} step={GAP_STEP} unit="s" />
        </>
      )}
    </List>
  )
}
