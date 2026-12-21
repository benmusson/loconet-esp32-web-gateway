/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Badge, Section, ToggleGroup } from '@loconet-web-gateway/ui'
import { useMemo, useState } from 'react'

import EmptyPanel from '../../components/EmptyPanel'
import useZoneNames from '../../features/layout/hooks/useZoneNames'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import formatAge from '../../utils/formatAge'
import sortedBy from '../../utils/sortedBy'

type SensorFilter = 'all' | 'on' | 'zones'

/**
 * Every sensor input reported on the bus, lit while on, named when it is a train zone's detector.
 */
export default function Sensors() {
  const sensors = useGateway((state) => state.sensors)
  const zones = useZoneNames()
  const now = useGatewayNow()
  const [filter, setFilter] = useState<SensorFilter>('all')
  const all = useMemo(
    () => sortedBy(sensors, (sensor) => sensor.address),
    [sensors]
  )
  const on = all.filter((sensor) => sensor.state === 'on').length
  const list = all.filter(
    (sensor) =>
      filter === 'all' ||
      (filter === 'on' && sensor.state === 'on') ||
      (filter === 'zones' && zones.has(sensor.address))
  )

  return (
    <Section
      title="Sensors"
      description="Inputs as last reported on the bus."
      actions={
        all.length > 0 && (
          <Badge tone={on > 0 ? 'warning' : 'outline'} dot={on > 0}>
            {on} on
          </Badge>
        )
      }
    >
      {all.length > 0 && (
        <ToggleGroup
          size="sm"
          aria-label="Show sensors"
          value={filter}
          onValueChange={setFilter}
          items={[
            { value: 'all', label: `All ${all.length}` },
            { value: 'on', label: 'On' },
            { value: 'zones', label: 'Train zones' },
          ]}
        />
      )}
      {all.length === 0 ? (
        <EmptyPanel icon="radio" title="No sensor reports seen yet">
          Block detectors and other inputs appear when they report on the bus.
        </EmptyPanel>
      ) : list.length === 0 ? (
        <p className="muted">No sensors match.</p>
      ) : (
        <div className="sensor-wrap">
          <div className="sensor-grid">
            {list.map((sensor) => {
              const zone = zones.get(sensor.address)
              return (
                <div
                  key={sensor.address}
                  className="sensor-tile"
                  data-on={sensor.state === 'on' || undefined}
                  title={`${sensor.source === 'aux' ? 'Aux' : 'Switch'} input`}
                >
                  <div className="sensor-head">
                    <span className="sensor-lamp" aria-hidden />
                    <span className="tile-address">{sensor.address}</span>
                    <span className="sensor-state">
                      {sensor.state === 'on' ? 'On' : 'Off'}
                    </span>
                  </div>
                  {zone && <span className="sensor-zone">{zone.name}</span>}
                  <span className="tile-age">
                    {formatAge(sensor.updated_ms, now)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </Section>
  )
}
