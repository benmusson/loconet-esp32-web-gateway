/* SPDX-License-Identifier: GPL-3.0-or-later */

import { counters, packets } from './bus.ts'
import { localIsoTime, now } from './clock.ts'
import { clientCount } from './webSocket.ts'

/** The throttle ID the gateway uses on the bus. */
export const THROTTLE_ID = 4080

/** The gateway's status, as `GET /api/status` and the status event carry it. */
export function status() {
  return {
    firmware: {
      version: '1.0.0',
      idf: 'v5.5.1',
      built: 'Dec 20 2026 08:00:00',
    },
    system: {
      uptime_ms: now(),
      free_heap: 128000,
      min_free_heap: 118000,
      reset_reason: 'software',
      partition: 'ota_0',
      ota_state: 'valid',
      crash_dump: false,
      time: localIsoTime(),
    },
    network: {
      hostname: 'loconet-gw',
      station: {
        configured: true,
        connected: true,
        ssid: 'Home',
        ip: '192.168.1.50',
        rssi: -48,
      },
      access_point: { active: false, ssid: '', ip: '' },
    },
    loconet: {
      received: counters.received,
      sent: counters.sent,
      bad_checksums: 0,
      dropped_packets: 0,
      busy_messages: 0,
      collisions: 0,
      throttle_id: THROTTLE_ID,
      last_packet_ms: packets.at(-1)?.ts ?? null,
    },
    clients: clientCount(),
  }
}
