/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, errorMessage } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'

import { startParty } from '../../../../store'

export interface PartyButtonProps {
  building: number
  disabled?: boolean
}

/** Starts a house party in a building now: it plays a colourful effect for a few minutes, then goes back. */
export default function PartyButton({ building, disabled }: PartyButtonProps) {
  const party = useMutation({ mutationFn: () => startParty(building) })
  return (
    <>
      <Button
        icon="sparkles"
        size="sm"
        disabled={disabled || party.isPending}
        onClick={() => party.mutate()}
      >
        Party
      </Button>
      {party.error && (
        <span className="ui-row-error">{errorMessage(party.error)}</span>
      )}
    </>
  )
}
