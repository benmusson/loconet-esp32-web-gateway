/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsOut } from '@loconet-web-gateway/api'
import { FieldRow, List, SwitchRow, TimeField } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import momentRanges from '../../utils/momentRanges'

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
          <FieldRow label="Time" error={errors['moments.lights_out.time']}>
            <TimeField
              label="Lights out time"
              value={lightsOut.time}
              onChange={(time) => onChange({ ...lightsOut, time })}
            />
          </FieldRow>
          <StepperRow
            label="Between buildings"
            value={lightsOut.gap_s}
            range={momentRanges.lightsOutGap}
            step={GAP_STEP}
            unit="s"
            error={errors['moments.lights_out.gap_s']}
            onValueChange={(gap_s) => onChange({ ...lightsOut, gap_s })}
          />
        </>
      )}
    </List>
  )
}
