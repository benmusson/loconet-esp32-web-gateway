/* SPDX-License-Identifier: GPL-3.0-or-later */
import PacketTicker from '../../features/monitor/components/PacketTicker'
import filterLog from '../../features/monitor/utils/filterLog'
import useGateway from '../../hooks/useGateway'

const SHOWN = 10

/**
 * The latest packets on the bus.
 */
export default function BusPanel() {
  const log = useGateway((state) => state.log)
  const rows = filterLog(log, 'all', '', SHOWN)
  if (rows.length === 0) return <p className="muted">Waiting for traffic.</p>
  return (
    <PacketTicker
      entries={rows}
      className="mini-log"
      fieldsClassName="mini-log-fields"
    />
  )
}
