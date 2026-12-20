import {
  Badge,
  Button,
  Card,
  EmptyState,
  Section,
  Table,
  type Tone,
  useAsyncAction,
} from '@esp32-web/ui'
import type { Slot } from '@loconet-gateway/api'
import { useMemo } from 'react'

import { gateway } from '../../api'
import ErrorText from '../../components/ErrorText'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import formatAge from '../../utils/formatAge'
import formatFunctions from '../../utils/formatFunctions'
import humanize from '../../utils/humanize'
import slotSpeedText from '../../utils/slotSpeedText'
import sortedBy from '../../utils/sortedBy'

const activityTones: Record<Slot['status']['activity'], Tone> = {
  in_use: 'success',
  common: 'info',
  idle: 'neutral',
  free: 'outline',
}

/**
 * The command station's slots in use, with a button to read them all again.
 */
export default function Slots() {
  const slots = useGateway((state) => state.slots)
  const throttleId = useGateway((state) => state.status?.loconet.throttle_id)
  const now = useGatewayNow()
  const { busy, error, run } = useAsyncAction()
  const list = useMemo(
    () =>
      sortedBy(slots, (slot) => slot.slot).filter(
        (slot) => slot.status.activity !== 'free'
      ),
    [slots]
  )

  return (
    <Section
      title="Slots"
      description="Command station slots in use. Free slots are hidden."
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
      {list.length === 0 ? (
        <EmptyState>
          No slots seen yet. Scan slots to read them from the command station.
        </EmptyState>
      ) : (
        <Card>
          <Table
            aria-label="Slots"
            head={
              <>
                <th data-align="end">Slot</th>
                <th data-align="end">Loco</th>
                <th>Activity</th>
                <th data-align="end">Speed</th>
                <th>Direction</th>
                <th>Functions on</th>
                <th data-align="end">Throttle ID</th>
                <th>Updated</th>
              </>
            }
          >
            {list.map((slot) => (
              <tr key={slot.slot}>
                <td data-align="end">{slot.slot}</td>
                <td data-align="end">
                  <strong>{slot.address}</strong>
                </td>
                <td>
                  <Badge tone={activityTones[slot.status.activity]}>
                    {humanize(slot.status.activity)}
                  </Badge>
                </td>
                <td data-align="end">{slotSpeedText(slot.speed)}</td>
                <td>{slot.direction}</td>
                <td>{formatFunctions(slot.functions)}</td>
                <td data-align="end">
                  {slot.throttle_id}
                  {slot.throttle_id === throttleId && (
                    <span className="muted"> (this gateway)</span>
                  )}
                </td>
                <td className="muted">{formatAge(slot.updated_ms, now)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </Section>
  )
}
