import { ToggleGroup, useAsyncAction } from '@esp32-web/ui'
import type { Switch, SwitchDirection } from '@loconet-gateway/api'
import { useEffect, useState } from 'react'

import { gateway } from '../../api'
import ErrorText from '../../components/ErrorText'
import formatAge from '../../utils/formatAge'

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
  const { error, run } = useAsyncAction()
  const [pending, setPending] = useState<SwitchDirection | null>(null)
  const updated = state?.updated_ms ?? null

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
    run(() => gateway.setSwitch(address, direction)).then((result) => {
      if (result === undefined) setPending(null)
    })
  }

  return (
    <div className="switch-tile">
      <div className="tile-header">
        <span className="tile-address">{address}</span>
        <span className="tile-age">
          {pending ? 'Sending' : formatAge(updated, now)}
        </span>
      </div>
      <ToggleGroup
        block
        size="sm"
        aria-label={`Switch ${address}`}
        value={pending ?? state?.direction ?? null}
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
