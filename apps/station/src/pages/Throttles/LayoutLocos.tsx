/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText, gateway } from '@loconet-web-gateway/common'
import { Badge, Button, Card, Icon, Section } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useMemo } from 'react'

import EmptyPanel from '../../components/EmptyPanel'
import FunctionPills from '../../components/FunctionPills'
import useAcquire from '../../features/throttles/hooks/useAcquire'
import isLocoSlot from '../../features/throttles/utils/isLocoSlot'
import slotSpeedText from '../../features/throttles/utils/slotSpeedText'
import useGateway from '../../hooks/useGateway'
import humanize from '../../utils/humanize'
import sortedBy from '../../utils/sortedBy'

/**
 * Locos the command station has slots for that this gateway does not drive, each with a button
 * to drive it.
 */
export default function LayoutLocos() {
  const slots = useGateway((state) => state.slots)
  const throttles = useGateway((state) => state.throttles)
  const scanSlots = useMutation({ mutationFn: () => gateway.scanSlots() })
  const take = useAcquire()
  const busy = scanSlots.isPending || take.isPending
  const locos = useMemo(
    () =>
      sortedBy(slots, (slot) => slot.address).filter(
        (slot) => isLocoSlot(slot) && !throttles[slot.address]
      ),
    [slots, throttles]
  )
  const scan = (
    <Button
      size="sm"
      icon="refresh"
      disabled={busy}
      onClick={() => scanSlots.mutate()}
    >
      Scan slots
    </Button>
  )

  return (
    <Section
      title="Locos on the layout"
      description="Locos the command station has a slot for."
      actions={locos.length > 0 && scan}
    >
      <ErrorText error={scanSlots.error ?? take.error} />
      {locos.length === 0 ? (
        <EmptyPanel icon="train" title="No other locos seen" actions={scan}>
          Scan slots to ask the command station which locos it knows.
        </EmptyPanel>
      ) : (
        <Card className="loco-card">
          <ul className="loco-list">
            {locos.map((slot) => (
              <li key={slot.slot} className="loco-row">
                <span className="loco-address">{slot.address}</span>
                <span className="loco-detail">
                  <span>
                    Slot {slot.slot} · speed {slotSpeedText(slot.speed)}
                  </span>
                  <span className="loco-direction">
                    <Icon
                      name={
                        slot.direction === 'forward'
                          ? 'arrowRight'
                          : 'arrowLeft'
                      }
                      size={12}
                    />
                    {slot.direction}
                  </span>
                  <FunctionPills functions={slot.functions} />
                </span>
                <Badge
                  tone={
                    slot.status.activity === 'in_use' ? 'warning' : 'outline'
                  }
                >
                  {humanize(slot.status.activity)}
                </Badge>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={busy}
                  onClick={() => take.mutate(slot.address)}
                >
                  Drive
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Section>
  )
}
