/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatDuration } from '@loconet-web-gateway/common'
import busErrors from '../../features/system/utils/busErrors'
import formatBytes from '../../features/system/utils/formatBytes'
import signalQuality from '../../features/system/utils/signalQuality'
import useGateway from '../../hooks/useGateway'

/**
 * The gateway's health in brief: Wi-Fi, memory, uptime, bus errors and clients.
 */
export default function GatewayPanel() {
  const status = useGateway((state) => state.status)
  if (!status) return <p className="muted">Waiting for the gateway.</p>
  const { station } = status.network
  const signal = signalQuality(station.rssi)
  const errors = busErrors(status.loconet)
  return (
    <dl className="mini-facts">
      <div>
        <dt>Wi-Fi</dt>
        <dd data-tone={station.connected ? signal.tone : 'danger'}>
          {station.connected
            ? `${signal.label}, ${station.rssi} dBm`
            : 'Offline'}
        </dd>
      </div>
      <div>
        <dt>Free memory</dt>
        <dd>{formatBytes(status.system.free_heap)}</dd>
      </div>
      <div>
        <dt>Running for</dt>
        <dd>{formatDuration(status.system.uptime_ms)}</dd>
      </div>
      <div>
        <dt>Bus errors</dt>
        <dd data-tone={errors > 0 ? 'warning' : undefined}>{errors}</dd>
      </div>
      <div>
        <dt>Packets</dt>
        <dd>
          {status.loconet.received.toLocaleString()} in,{' '}
          {status.loconet.sent.toLocaleString()} out
        </dd>
      </div>
      <div>
        <dt>Live clients</dt>
        <dd>{status.clients}</dd>
      </div>
    </dl>
  )
}
