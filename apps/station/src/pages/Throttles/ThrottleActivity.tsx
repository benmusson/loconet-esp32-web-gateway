/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMemo } from 'react'

import PacketTicker from '../../features/monitor/components/PacketTicker'
import locoActivity from '../../features/throttles/utils/locoActivity'
import useGateway from '../../hooks/useGateway'

const SHOWN = 8

/**
 * The latest bus packets about the locos this gateway drives, from any throttle on the bus.
 */
export default function ThrottleActivity() {
  const log = useGateway((state) => state.log)
  const throttles = useGateway((state) => state.throttles)
  const slots = useMemo(
    () =>
      new Set(
        Object.values(throttles).flatMap((throttle) =>
          throttle.slot === null ? [] : [throttle.slot]
        )
      ),
    [throttles]
  )
  const rows = useMemo(() => locoActivity(log, slots, SHOWN), [log, slots])
  if (slots.size === 0) return null

  return (
    <section className="side-card">
      <h2 className="side-card-title">Bus activity for these locos</h2>
      {rows.length === 0 ? (
        <p className="muted">No packets about their slots yet.</p>
      ) : (
        <PacketTicker
          entries={rows}
          className="activity-list"
          fieldsClassName="activity-fields"
        />
      )}
    </section>
  )
}
