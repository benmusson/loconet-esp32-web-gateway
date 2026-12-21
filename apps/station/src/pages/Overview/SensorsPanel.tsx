/* SPDX-License-Identifier: GPL-3.0-or-later */

import useZoneNames from '../../features/layout/hooks/useZoneNames'
import useGateway from '../../hooks/useGateway'
import sortedBy from '../../utils/sortedBy'

/**
 * Every sensor as a small lamp with its address, named when it is a train zone.
 */
export default function SensorsPanel() {
  const sensors = useGateway((state) => state.sensors)
  const zones = useZoneNames()
  const list = sortedBy(sensors, (sensor) => sensor.address)
  if (list.length === 0) return <p className="muted">No sensor reports yet.</p>
  return (
    <div className="mini-sensors">
      {list.map((sensor) => (
        <span
          key={sensor.address}
          className="mini-sensor"
          data-on={sensor.state === 'on' || undefined}
          title={zones.get(sensor.address)?.name}
        >
          <i aria-hidden />
          {sensor.address}
          {zones.has(sensor.address) && (
            <small>{zones.get(sensor.address)?.name}</small>
          )}
        </span>
      ))}
    </div>
  )
}
