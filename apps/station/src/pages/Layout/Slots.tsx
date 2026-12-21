/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Slot } from '@loconet-web-gateway/api'
import { ErrorText, gateway } from '@loconet-web-gateway/common'
import {
  Badge,
  Button,
  Card,
  Icon,
  Section,
  Table,
  type Tone,
} from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useMemo } from 'react'

import EmptyPanel from '../../components/EmptyPanel'
import FunctionPills from '../../components/FunctionPills'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import { SPEED_MAX } from '../../utils/clampSpeed'
import formatAge from '../../utils/formatAge'
import humanize from '../../utils/humanize'
import slotSpeed from '../../utils/slotSpeed'
import sortedBy from '../../utils/sortedBy'

const activityTones: Record<Slot['status']['activity'], Tone> = {
  in_use: 'success',
  common: 'info',
  idle: 'neutral',
  free: 'outline',
}

function SpeedCell({ speedByte }: { speedByte: number }) {
  const speed = slotSpeed(speedByte)
  if (speed === 'emergency_stop') {
    return <span className="slot-estop">E-stop</span>
  }
  return (
    <span className="slot-speed">
      <span className="slot-speed-bar" aria-hidden>
        <span style={{ width: `${(speed / SPEED_MAX) * 100}%` }} />
      </span>
      <span className="mono">{speed}</span>
    </span>
  )
}

/**
 * The command station's slots in use, with a button to read them all again.
 */
export default function Slots() {
  const slots = useGateway((state) => state.slots)
  const throttleId = useGateway((state) => state.status?.loconet.throttle_id)
  const now = useGatewayNow()
  const {
    isPending: busy,
    error,
    mutate: scanSlots,
  } = useMutation({ mutationFn: () => gateway.scanSlots() })
  const list = useMemo(
    () =>
      sortedBy(slots, (slot) => slot.slot).filter(
        (slot) => slot.status.activity !== 'free'
      ),
    [slots]
  )
  const scan = (
    <Button
      size="sm"
      icon="refresh"
      disabled={busy}
      onClick={() => scanSlots()}
    >
      {busy ? 'Scanning' : 'Scan slots'}
    </Button>
  )

  return (
    <Section
      title="Slots"
      description="Command station slots in use. Free slots are hidden."
      actions={list.length > 0 && scan}
    >
      <ErrorText error={error} />
      {list.length === 0 ? (
        <EmptyPanel icon="gauge" title="No slots seen yet" actions={scan}>
          Scan to read every slot from the command station.
        </EmptyPanel>
      ) : (
        <Card className="table-card">
          <Table
            aria-label="Slots"
            head={
              <>
                <th data-align="end">Slot</th>
                <th data-align="end">Loco</th>
                <th>Activity</th>
                <th>Speed</th>
                <th>Direction</th>
                <th>Functions on</th>
                <th data-align="end">Throttle ID</th>
                <th>Updated</th>
              </>
            }
          >
            {list.map((slot) => (
              <tr key={slot.slot}>
                <td data-align="end" className="muted">
                  {slot.slot}
                </td>
                <td data-align="end">
                  <strong className="slot-loco">{slot.address}</strong>
                </td>
                <td>
                  <Badge tone={activityTones[slot.status.activity]}>
                    {humanize(slot.status.activity)}
                  </Badge>
                </td>
                <td>
                  <SpeedCell speedByte={slot.speed} />
                </td>
                <td>
                  <span className="slot-direction">
                    <Icon
                      name={
                        slot.direction === 'forward'
                          ? 'arrowRight'
                          : 'arrowLeft'
                      }
                      size={14}
                    />
                    {humanize(slot.direction)}
                  </span>
                </td>
                <td>
                  <FunctionPills functions={slot.functions} />
                </td>
                <td data-align="end" className="mono">
                  {slot.throttle_id === throttleId ? (
                    <Badge tone="info">This gateway</Badge>
                  ) : (
                    slot.throttle_id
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
