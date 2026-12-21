/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import { Milliseconds } from './common'

const Text = Type.String({ maxLength: 32 })
const Address = Type.String({ maxLength: 15 })

export const Status = Type.Object(
  {
    firmware: Type.Object({
      version: Text,
      idf: Text,
      built: Text,
    }),
    system: Type.Object({
      uptime_ms: Milliseconds,
      free_heap: Type.Integer(),
      min_free_heap: Type.Integer(),
      reset_reason: Type.String(),
      partition: Text,
      ota_state: Type.Union([
        Type.Literal('new'),
        Type.Literal('pending_verify'),
        Type.Literal('valid'),
        Type.Literal('invalid'),
        Type.Literal('aborted'),
        Type.Literal('undefined'),
      ]),
      crash_dump: Type.Boolean(),
      time: Type.Union([Type.String({ maxLength: 19 }), Type.Null()], {
        description:
          'Local date and time as YYYY-MM-DDTHH:MM:SS, once set from the network.',
      }),
    }),
    network: Type.Object({
      hostname: Text,
      station: Type.Object({
        configured: Type.Boolean(),
        connected: Type.Boolean(),
        ssid: Text,
        ip: Address,
        rssi: Type.Integer(),
      }),
      access_point: Type.Object({
        active: Type.Boolean(),
        ssid: Text,
        ip: Address,
      }),
    }),
    loconet: Type.Object({
      received: Type.Integer(),
      sent: Type.Integer(),
      bad_checksums: Type.Integer(),
      dropped_packets: Type.Integer(),
      busy_messages: Type.Integer(),
      collisions: Type.Integer(),
      throttle_id: Type.Integer(),
      last_packet_ms: Type.Union([Milliseconds, Type.Null()]),
    }),
    clients: Type.Integer({ description: 'Connected WebSocket clients.' }),
  },
  { $id: 'Status' }
)
export type Status = Static<typeof Status>

export const NetworkSettings = Type.Object(
  { ssid: Type.String(), hostname: Type.String() },
  { $id: 'NetworkSettings' }
)
export type NetworkSettings = Static<typeof NetworkSettings>

export const NetworkUpdate = Type.Object({
  ssid: Type.String({ minLength: 1, maxLength: 32 }),
  password: Type.Optional(
    Type.String({
      maxLength: 64,
      description: 'Leave out to keep the saved password.',
    })
  ),
  hostname: Type.Optional(
    Type.String({ maxLength: 32, pattern: '^[a-z0-9][a-z0-9-]{0,31}$' })
  ),
})
export type NetworkUpdate = Static<typeof NetworkUpdate>
