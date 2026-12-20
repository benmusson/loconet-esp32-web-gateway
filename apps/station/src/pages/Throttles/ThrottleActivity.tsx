import { useMemo } from 'react'

import useGateway from '../../hooks/useGateway'
import formatClock from '../../utils/formatClock'
import formatFields from '../../utils/formatFields'
import locoActivity from '../../utils/locoActivity'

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
        <ul className="activity-list">
          {rows.map((entry) => (
            <li key={entry.id}>
              <span className="mono muted">
                {formatClock(entry.time).slice(0, 8)}
              </span>
              <strong className="mono">{entry.packet.name}</strong>
              <span className="mono muted activity-fields">
                {formatFields(entry.packet.fields)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
