/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsDusk } from '@loconet-web-gateway/api'
import { DUSK_WEATHER_MIN } from '@loconet-web-gateway/api'
import { List, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import momentRanges from '../../utils/momentRanges'

export interface DuskGroupProps {
  dusk: LightsDusk
  errors: Record<string, string>
  status: string
  onChange: (dusk: LightsDusk) => void
}

const GAP_STEP = 5

/**
 * Dusk: whether the buildings light one at a time before sunset, how long before, the pause between them, and
 * whether a grey sky brings it forward, with today's start time under it.
 */
export default function DuskGroup({
  dusk,
  errors,
  status,
  onChange,
}: DuskGroupProps) {
  return (
    <List
      header="Dusk"
      footer={
        <>
          <p>{status}</p>
          <p>
            The buildings light one at a time in a random order. Earlier when
            cloudy reads the weather on the internet and starts up to{' '}
            {DUSK_WEATHER_MIN} minutes sooner under a grey sky.
          </p>
        </>
      }
    >
      <SwitchRow
        label="Enable"
        checked={dusk.enabled}
        onCheckedChange={(enabled) => onChange({ ...dusk, enabled })}
      />
      {dusk.enabled && (
        <>
          <StepperRow
            label="Before sunset"
            value={dusk.before_sunset_min}
            range={momentRanges.beforeSunset}
            step={GAP_STEP}
            unit="min"
            error={errors['moments.dusk.before_sunset_min']}
            onValueChange={(before_sunset_min) =>
              onChange({ ...dusk, before_sunset_min })
            }
          />
          <StepperRow
            label="Between buildings"
            value={dusk.gap_s}
            range={momentRanges.duskGap}
            step={GAP_STEP}
            unit="s"
            error={errors['moments.dusk.gap_s']}
            onValueChange={(gap_s) => onChange({ ...dusk, gap_s })}
          />
          <SwitchRow
            label="Earlier when cloudy"
            checked={dusk.weather}
            onCheckedChange={(weather) => onChange({ ...dusk, weather })}
          />
        </>
      )}
    </List>
  )
}
