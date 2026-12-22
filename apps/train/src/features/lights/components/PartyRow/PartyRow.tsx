/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ActionRow, errorMessage } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'

import { startParty } from '../../../../store'

/** A row that starts a house party in a building now: a colourful effect for a few minutes, then back as it was. */
export default function PartyRow({ building }: { building: number }) {
  const party = useMutation({ mutationFn: () => startParty(building) })
  return (
    <ActionRow
      label={party.isSuccess ? 'Party started' : 'Start a house party'}
      error={party.error ? errorMessage(party.error) : undefined}
      disabled={party.isPending}
      onClick={() => party.mutate()}
    />
  )
}
