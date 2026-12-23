/* SPDX-License-Identifier: GPL-3.0-or-later */

import { counters, packets } from './bus.ts'
import { now } from './clock.ts'
import { THROTTLE_ID } from './throttleId.ts'
import { localIsoTime } from './time/timeZone.ts'
import { trainWorld } from './train/index.ts'
import { wallClock } from './wallClock.ts'
import { clientCount } from './webSocket.ts'

/** The gateway's local date and time in the train's time zone, or null while its clock is unset. */
export function gatewayTime(): string | null {
  const date = wallClock.date()
  const zone = trainWorld.settings().config.schedule.time_zone
  return date === null ? null : localIsoTime(zone, date)
}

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
      largest_free_block: 65536,
      tasks: [
        { name: 'gateway', min_free_stack: 3800 },
        { name: 'httpd', min_free_stack: 6100 },
        { name: 'outbound_http', min_free_stack: 3300 },
      ],
      reset_reason: 'software',
      partition: 'ota_0',
      ota_state: 'valid',
      crash_dump: false,
      time: gatewayTime(),
      clock: wallClock.source(),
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
