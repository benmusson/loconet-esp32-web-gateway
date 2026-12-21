/* SPDX-License-Identifier: GPL-3.0-or-later */

import SwitchTile from '../../features/layout/components/SwitchTile'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import sortedBy from '../../utils/sortedBy'

/**
 * The switches seen on the bus with their buttons.
 */
export default function SwitchesPanel() {
  const switches = useGateway((state) => state.switches)
  const now = useGatewayNow()
  const list = sortedBy(switches, (item) => item.address)
  if (list.length === 0) return <p className="muted">No switches seen yet.</p>
  return (
    <div className="switch-grid">
      {list.map((item) => (
        <SwitchTile
          key={item.address}
          address={item.address}
          state={item}
          now={now}
        />
      ))}
    </div>
  )
}
