import { Badge, EmptyState, Section } from '@esp32-web/ui'
import { useMemo } from 'react'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import formatAge from '../../utils/formatAge'
import sortedBy from '../../utils/sortedBy'

/**
 * Every sensor input reported on the bus, highlighted while on.
 */
export default function Sensors() {
  const sensors = useGateway((state) => state.sensors)
  const now = useGatewayNow()
  const list = useMemo(
    () => sortedBy(sensors, (sensor) => sensor.address),
    [sensors]
  )
  const on = list.filter((sensor) => sensor.state === 'on').length

  return (
    <Section
      title="Sensors"
      description="Inputs as last reported on the bus."
      actions={
        list.length > 0 && (
          <Badge tone={on > 0 ? 'warning' : 'outline'}>{on} on</Badge>
        )
      }
    >
      {list.length === 0 ? (
        <EmptyState>No sensor reports seen yet.</EmptyState>
      ) : (
        <div className="sensor-grid">
          {list.map((sensor) => (
            <div
              key={sensor.address}
              className="sensor-tile"
              data-on={sensor.state === 'on' || undefined}
              title={`${sensor.source} input, ${formatAge(sensor.updated_ms, now)}`}
            >
              <span className="tile-address">{sensor.address}</span>
              <span className="sensor-state">
                {sensor.state === 'on' ? 'On' : 'Off'}
              </span>
            </div>
          ))}
        </div>
      )}
    </Section>
  )
}
