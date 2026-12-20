import {
  Badge,
  Button,
  Card,
  EmptyState,
  Section,
  useAsyncAction,
} from '@esp32-web/ui'
import { useMemo } from 'react'

import { gateway } from '../../api'
import ErrorText from '../../components/ErrorText'
import useGateway from '../../hooks/useGateway'
import { acquire } from '../../store'
import humanize from '../../utils/humanize'
import isLocoSlot from '../../utils/isLocoSlot'
import slotSpeedText from '../../utils/slotSpeedText'
import sortedBy from '../../utils/sortedBy'

/**
 * Locos the command station has slots for that this gateway does not drive, each with a button
 * to drive it.
 */
export default function LayoutLocos() {
  const slots = useGateway((state) => state.slots)
  const throttles = useGateway((state) => state.throttles)
  const { busy, error, run } = useAsyncAction()
  const locos = useMemo(
    () =>
      sortedBy(slots, (slot) => slot.address).filter(
        (slot) => isLocoSlot(slot) && !throttles[slot.address]
      ),
    [slots, throttles]
  )

  return (
    <Section
      title="Locos on the layout"
      description="Locos the command station has a slot for."
      actions={
        <Button
          size="sm"
          icon="refresh"
          disabled={busy}
          onClick={() => run(() => gateway.scanSlots())}
        >
          Scan slots
        </Button>
      }
    >
      <ErrorText error={error} />
      {locos.length === 0 ? (
        <EmptyState>
          No other locos seen. Scan slots to ask the command station.
        </EmptyState>
      ) : (
        <Card>
          <ul className="loco-list">
            {locos.map((slot) => (
              <li key={slot.slot} className="loco-row">
                <span className="loco-address">{slot.address}</span>
                <span className="loco-detail">
                  Slot {slot.slot} · speed {slotSpeedText(slot.speed)} ·{' '}
                  {slot.direction}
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
                  disabled={busy}
                  onClick={() => run(() => acquire(slot.address, false))}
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
