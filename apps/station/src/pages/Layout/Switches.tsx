/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Badge, Section } from '@loconet-web-gateway/ui'
import { useMemo, useState } from 'react'

import EmptyPanel from '../../components/EmptyPanel'
import SwitchTile from '../../features/layout/components/SwitchTile'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import sortedBy from '../../utils/sortedBy'
import AddSwitchForm from './AddSwitchForm'

/**
 * Every switch seen on the bus plus any added here, each with buttons to set it.
 */
export default function Switches() {
  const switches = useGateway((state) => state.switches)
  const now = useGatewayNow()
  const [added, setAdded] = useState<number[]>([])

  const addresses = useMemo(() => {
    const seen = sortedBy(switches, (item) => item.address).map(
      (item) => item.address
    )
    return [...new Set([...seen, ...added])].sort((a, b) => a - b)
  }, [switches, added])

  return (
    <Section
      title="Switches"
      description="Last position commanded on the bus."
      actions={
        addresses.length > 0 && (
          <Badge tone="outline">{addresses.length} known</Badge>
        )
      }
    >
      <AddSwitchForm onAdd={(address) => setAdded([...added, address])} />
      {addresses.length === 0 ? (
        <EmptyPanel icon="split" title="No switches seen yet">
          They appear when anything on the bus sets one. Add one by address to
          set it from here.
        </EmptyPanel>
      ) : (
        <div className="switch-grid">
          {addresses.map((address) => (
            <SwitchTile
              key={address}
              address={address}
              state={switches[address] ?? null}
              now={now}
            />
          ))}
        </div>
      )}
    </Section>
  )
}
