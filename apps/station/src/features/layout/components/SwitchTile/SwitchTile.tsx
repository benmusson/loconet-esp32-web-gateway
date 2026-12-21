/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Switch, SwitchDirection } from '@loconet-web-gateway/api'
import { ErrorText, gateway } from '@loconet-web-gateway/common'
import { ToggleGroup } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import formatAge from '../../../../utils/formatAge'
import TurnoutGlyph from './TurnoutGlyph'

const PENDING_MS = 3_000

export interface SwitchTileProps {
  address: number
  state: Switch | null
  now: number | null
}

/**
 * One switch with buttons to close or throw it. The chosen position shows as pending until the bus
 * reports it.
 */
export default function SwitchTile({ address, state, now }: SwitchTileProps) {
  const [pending, setPending] = useState<SwitchDirection | null>(null)
  const { error, mutate } = useMutation({
    mutationFn: (direction: SwitchDirection) =>
      gateway.setSwitch(address, { direction }),
    onError: () => setPending(null),
  })
  const updated = state?.updated_ms ?? null
  const shown = pending ?? state?.direction ?? null

  useEffect(() => {
    if (pending === null) return
    const timer = setTimeout(() => setPending(null), PENDING_MS)
    return () => clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (updated !== null) setPending(null)
  }, [updated])

  const set = (direction: SwitchDirection) => {
    setPending(direction)
    mutate(direction)
  }

  return (
    <div
      className="switch-tile"
      data-direction={shown ?? undefined}
      data-pending={pending ? true : undefined}
    >
      <div className="tile-header">
        <TurnoutGlyph direction={shown} />
        <div className="tile-heading">
          <span className="tile-address">{address}</span>
          <span className="tile-age">
            {pending
              ? 'Sending'
              : state
                ? `${state.direction === 'closed' ? 'Closed' : 'Thrown'} ${formatAge(updated, now)}`
                : 'Not seen on the bus'}
          </span>
        </div>
      </div>
      <ToggleGroup
        block
        size="sm"
        aria-label={`Switch ${address}`}
        value={shown}
        onValueChange={set}
        items={[
          { value: 'closed', label: 'Closed' },
          { value: 'thrown', label: 'Thrown' },
        ]}
      />
      <ErrorText error={error} />
    </div>
  )
}
