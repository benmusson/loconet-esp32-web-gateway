/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import { Milliseconds } from './common'
import { TASK_STACK_LIMIT } from './limits'

const Text = Type.String({ maxLength: 32 })
const Address = Type.String({ maxLength: 15 })

export const ClockSource = Type.Union(
  [Type.Literal('network'), Type.Literal('manual'), Type.Literal('unset')],
  {
    $id: 'ClockSource',
    description:
      'How the gateway’s clock was set: by a network time server, by hand from a phone or browser, or not yet.',
  }
)
export type ClockSource = Static<typeof ClockSource>

const LocalDateTime = Type.Union(
  [Type.String({ maxLength: 19 }), Type.Null()],
  {
    description:
      'Local date and time as YYYY-MM-DDTHH:MM:SS, in the train’s time zone, once the clock is set.',
  }
)

export const TaskStack = Type.Object(
  {
    name: Type.String({ maxLength: 15 }),
    min_free_stack: Type.Integer({
      description: 'The least stack the task has had left, in bytes.',
    }),
  },
  { $id: 'TaskStack' }
)
export type TaskStack = Static<typeof TaskStack>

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
      largest_free_block: Type.Integer({
        description: 'The largest block of heap free in one piece, in bytes.',
      }),
      tasks: Type.Array(TaskStack, {
        maxItems: TASK_STACK_LIMIT,
        description:
          'The gateway’s tasks with the least stack each has had left.',
      }),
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
      time: LocalDateTime,
      clock: ClockSource,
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

export const TimeSettings = Type.Object(
  {
    network: Type.Boolean({
      default: true,
      description: 'Set the clock from a network time server.',
    }),
    server: Type.String({
      minLength: 1,
      maxLength: 63,
      pattern: '^[A-Za-z0-9.-]+$',
      default: 'pool.ntp.org',
      description: 'The NTP server’s name or address.',
    }),
  },
  { $id: 'TimeSettings' }
)
export type TimeSettings = Static<typeof TimeSettings>

export const GatewayClock = Type.Object(
  {
    time: LocalDateTime,
    source: ClockSource,
    settings: TimeSettings,
  },
  { $id: 'GatewayClock' }
)
export type GatewayClock = Static<typeof GatewayClock>

export const ClockSet = Type.Object(
  {
    unix_ms: Type.Integer({
      minimum: 1704067200000,
      description: 'Milliseconds since 1970-01-01 UTC. 2024 or later.',
    }),
  },
  { $id: 'ClockSet' }
)
export type ClockSet = Static<typeof ClockSet>
