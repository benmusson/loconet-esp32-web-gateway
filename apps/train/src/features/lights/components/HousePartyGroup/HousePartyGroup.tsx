/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsHouseParty } from '@loconet-web-gateway/api'
import { List, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import useFieldBinder from '../../../../hooks/useFieldBinder'

export interface HousePartyGroupProps {
  party: LightsHouseParty
  errors: Record<string, string>
  onChange: (party: LightsHouseParty) => void
}

const EVERY_STEP = 10

/** House party: whether a lit building plays a colourful effect now and then in the evening, how often and how long. */
export default function HousePartyGroup({
  party,
  errors,
  onChange,
}: HousePartyGroupProps) {
  const field = useFieldBinder(party, onChange, errors, 'moments.house_party')
  return (
    <List
      header="House party"
      footer="Between Dusk and Lights out, a lit building plays a colourful effect for a few minutes now and then. A building's Party button starts one at any time."
    >
      <SwitchRow
        label="Enable"
        checked={party.enabled}
        onCheckedChange={(enabled) => onChange({ ...party, enabled })}
      />
      {party.enabled && (
        <>
          <StepperRow
            {...field.number('every_min')}
            step={EVERY_STEP}
            unit="min"
          />
          <StepperRow {...field.number('party_min')} unit="min" />
        </>
      )}
    </List>
  )
}
