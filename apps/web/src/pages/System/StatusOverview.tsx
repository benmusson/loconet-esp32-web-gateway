import { Badge, Card, DescriptionList, Section } from '@esp32-web/ui'

import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import formatAge from '../../utils/formatAge'
import formatBytes from '../../utils/formatBytes'
import formatDuration from '../../utils/formatDuration'
import humanize from '../../utils/humanize'

/**
 * Firmware, memory, network and bus counters from the latest status.
 */
export default function StatusOverview() {
  const status = useGateway((state) => state.status)
  const now = useGatewayNow()
  if (!status) {
    return (
      <Section title="Status">
        <Card>Waiting for the gateway.</Card>
      </Section>
    )
  }
  const { firmware, system, network, loconet } = status
  const { station, access_point: accessPoint } = network

  return (
    <Section title="Status" description="Updated every 5 seconds.">
      <div className="system-grid">
        <Card title="Gateway">
          <DescriptionList
            items={[
              ['Firmware', `${firmware.version} (built ${firmware.built})`],
              ['ESP-IDF', firmware.idf],
              ['Running for', formatDuration(system.uptime_ms)],
              ['Last restart', humanize(system.reset_reason)],
              [
                'App partition',
                <>
                  {system.partition}{' '}
                  <Badge
                    tone={system.ota_state === 'valid' ? 'outline' : 'warning'}
                  >
                    {humanize(system.ota_state)}
                  </Badge>
                </>,
              ],
              [
                'Free memory',
                `${formatBytes(system.free_heap)} (lowest ${formatBytes(system.min_free_heap)})`,
              ],
            ]}
          />
        </Card>
        <Card title="Network">
          <DescriptionList
            items={[
              ['Hostname', `${network.hostname}.local`],
              [
                'Wi-Fi',
                station.connected
                  ? `${station.ssid}, ${station.ip}, ${station.rssi} dBm`
                  : station.configured
                    ? `Connecting to ${station.ssid}`
                    : 'Not set up',
              ],
              [
                'Setup network',
                accessPoint.active
                  ? `${accessPoint.ssid}, ${accessPoint.ip}`
                  : 'Off',
              ],
              ['Live clients', status.clients],
            ]}
          />
        </Card>
        <Card title="LocoNet">
          <DescriptionList
            items={[
              ['Received', loconet.received],
              ['Sent', loconet.sent],
              ['Bad checksums', loconet.bad_checksums],
              ['Dropped', loconet.dropped_packets],
              ['Bus busy', loconet.busy_messages],
              ['Collisions', loconet.collisions],
              ['Last packet', formatAge(loconet.last_packet_ms, now)],
              ['Throttle ID', loconet.throttle_id],
            ]}
          />
        </Card>
      </div>
    </Section>
  )
}
