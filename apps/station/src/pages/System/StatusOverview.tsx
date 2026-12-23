/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { ClockSource } from '@loconet-web-gateway/api'
import { formatDuration } from '@loconet-web-gateway/common'
import { Badge, Card, DescriptionList, Section } from '@loconet-web-gateway/ui'

import EmptyPanel from '../../components/EmptyPanel'
import Stat from '../../components/Stat'
import busErrors from '../../features/system/utils/busErrors'
import formatBytes from '../../features/system/utils/formatBytes'
import formatDateTime from '../../features/system/utils/formatDateTime'
import signalQuality from '../../features/system/utils/signalQuality'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import useZoneLabel from '../../hooks/useZoneLabel'
import formatAge from '../../utils/formatAge'
import humanize from '../../utils/humanize'

const CLOCK_SOURCES: Record<ClockSource, string> = {
  network: 'Network time',
  manual: 'Set by hand',
  unset: 'Not set',
}

/**
 * Key figures, then firmware, memory, network, the least stack each task has had left and bus counters from the latest
 * status.
 */
export default function StatusOverview() {
  const status = useGateway((state) => state.status)
  const now = useGatewayNow()
  const zone = useZoneLabel()
  if (!status) {
    return (
      <Section title="System">
        <EmptyPanel icon="cpu" title="No status yet" />
      </Section>
    )
  }
  const { firmware, system, network, loconet } = status
  const { station, access_point: accessPoint } = network
  const signal = signalQuality(station.rssi)
  const errors = busErrors(loconet)

  return (
    <Section
      title="System"
      description="Gateway status, updated every 5 seconds."
    >
      <div className="stat-grid">
        <Stat
          label="Running for"
          icon="clock"
          value={formatDuration(system.uptime_ms)}
          detail={`Last restart: ${humanize(system.reset_reason).toLowerCase()}`}
        />
        <Stat
          label="Free memory"
          icon="cpu"
          value={formatBytes(system.free_heap)}
          detail={`Lowest ${formatBytes(system.min_free_heap)} · largest block ${formatBytes(system.largest_free_block)}`}
        />
        <Stat
          label="Wi-Fi"
          icon="wifi"
          value={station.connected ? `${station.rssi} dBm` : 'Offline'}
          meter={station.connected ? signal.fraction : 0}
          tone={station.connected ? signal.tone : 'danger'}
          detail={
            station.connected
              ? `${signal.label} · ${station.ssid}`
              : station.configured
                ? `Connecting to ${station.ssid}`
                : 'Not set up'
          }
        />
        <Stat
          label="LocoNet"
          icon="activity"
          value={loconet.received.toLocaleString()}
          detail={`Received · ${loconet.sent.toLocaleString()} sent`}
        />
        <Stat
          label="Bus errors"
          icon="circleAlert"
          value={errors}
          tone={errors > 0 ? 'warning' : undefined}
          detail={`${loconet.busy_messages} busy replies`}
        />
        <Stat
          label="Live clients"
          icon="radio"
          value={status.clients}
          detail="Browsers on the event stream"
        />
      </div>
      <div className="system-grid">
        <Card title="Gateway">
          <DescriptionList
            items={[
              ['Firmware', firmware.version],
              ['Built', formatDateTime(firmware.built)],
              ['ESP-IDF', firmware.idf],
              [
                'App partition',
                <span key="partition" className="system-inline">
                  <span className="mono">{system.partition}</span>
                  <Badge
                    tone={system.ota_state === 'valid' ? 'outline' : 'warning'}
                  >
                    {humanize(system.ota_state)}
                  </Badge>
                </span>,
              ],
              [
                'Local time',
                system.time ? (
                  <span key="time" className="system-inline">
                    {`${formatDateTime(system.time)} ${zone}`.trim()}
                    <Badge tone="outline">{CLOCK_SOURCES[system.clock]}</Badge>
                  </span>
                ) : (
                  'Not set yet'
                ),
              ],
            ]}
          />
        </Card>
        <Card title="Network">
          <DescriptionList
            items={[
              [
                'Hostname',
                <span key="host" className="mono">
                  {network.hostname}.local
                </span>,
              ],
              ['Network', station.configured ? station.ssid : 'Not set up'],
              [
                'Address',
                station.connected ? (
                  <span key="ip" className="mono">
                    {station.ip}
                  </span>
                ) : (
                  'Not connected'
                ),
              ],
              [
                'Setup network',
                accessPoint.active
                  ? `${accessPoint.ssid}, ${accessPoint.ip}`
                  : 'Off',
              ],
            ]}
          />
        </Card>
        <Card title="Task stacks">
          <DescriptionList
            items={system.tasks.map((task) => [
              task.name,
              `${formatBytes(task.min_free_stack)} left at least`,
            ])}
          />
        </Card>
        <Card title="LocoNet">
          <DescriptionList
            items={[
              ['Received', loconet.received.toLocaleString()],
              ['Sent', loconet.sent.toLocaleString()],
              ['Bad checksums', loconet.bad_checksums],
              ['Dropped', loconet.dropped_packets],
              ['Bus busy', loconet.busy_messages],
              ['Collisions', loconet.collisions],
              ['Last packet', formatAge(loconet.last_packet_ms, now)],
              [
                'Throttle ID',
                <span key="id" className="mono">
                  {loconet.throttle_id}
                </span>,
              ],
            ]}
          />
        </Card>
      </div>
    </Section>
  )
}
