/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsHouseParty } from '@loconet-web-gateway/api'
import { List, SwitchRow } from '@loconet-web-gateway/ui'

import StepperRow from '../../../../components/StepperRow'
import momentRanges from '../../utils/momentRanges'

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
            label="About every"
            value={party.every_min}
            range={momentRanges.partyEvery}
            step={EVERY_STEP}
            unit="min"
            error={errors['moments.house_party.every_min']}
            onValueChange={(every_min) => onChange({ ...party, every_min })}
          />
          <StepperRow
            label="Lasts"
            value={party.party_min}
            range={momentRanges.partyLength}
            unit="min"
            error={errors['moments.house_party.party_min']}
            onValueChange={(party_min) => onChange({ ...party, party_min })}
          />
        </>
      )}
    </List>
  )
}
