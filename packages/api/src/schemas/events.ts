/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import { Milliseconds } from './common'
import { Power, Sensor, Slot, Switch } from './layout'
import { LightsStatus } from './lights'
import { Status } from './status'
import { Throttle } from './throttle'
import { TrainStatus } from './train'

const LOCONET_MESSAGE_MAX_SIZE = 127
const PACKET_BYTES_LENGTH = LOCONET_MESSAGE_MAX_SIZE * 3 - 1

export const Packet = Type.Object(
  {
    ts: Milliseconds,
    opcode: Type.Integer({ minimum: 0, maximum: 255 }),
    name: Type.String({
      description: 'loconet_opcode_to_string, such as SW_REQ, or UNKNOWN.',
    }),
    bytes: Type.String({
      maxLength: PACKET_BYTES_LENGTH,
      description: 'Hex bytes separated by spaces, checksum included.',
    }),
    fields: Type.Record(Type.String(), Type.Unknown(), {
      description:
        'Decoded fields for messages loconet-c can decode; empty otherwise.',
    }),
  },
  { $id: 'Packet' }
)
export type Packet = Static<typeof Packet>

export const TransmitResult = Type.Union([
  Type.Literal('ok'),
  Type.Literal('bus_busy'),
  Type.Literal('no_echo'),
  Type.Literal('disconnected'),
  Type.Literal('cancelled'),
])
export type TransmitResult = Static<typeof TransmitResult>

export const Snapshot = Type.Object(
  {
    type: Type.Literal('snapshot'),
    ts: Milliseconds,
    status: Status,
    power: Power,
    slots: Type.Array(Slot),
    switches: Type.Array(Switch),
    sensors: Type.Array(Sensor),
    throttles: Type.Array(Throttle),
    train: TrainStatus,
    lights: LightsStatus,
    packets: Type.Array(Packet, {
      description: 'The most recent packets, oldest first, up to 64.',
    }),
  },
  { $id: 'Snapshot' }
)
export type Snapshot = Static<typeof Snapshot>

export const PacketEvent = Type.Object(
  { type: Type.Literal('packet'), packet: Packet },
  { $id: 'PacketEvent' }
)
export const TransmitEvent = Type.Object(
  {
    type: Type.Literal('transmit'),
    ts: Milliseconds,
    result: TransmitResult,
    packet: Packet,
  },
  {
    $id: 'TransmitEvent',
    description: 'The outcome of a message the gateway sent.',
  }
)
export const PowerEvent = Type.Object(
  { type: Type.Literal('power'), power: Power },
  { $id: 'PowerEvent' }
)
export const SlotEvent = Type.Object(
  { type: Type.Literal('slot'), slot: Slot },
  { $id: 'SlotEvent' }
)
export const SwitchEvent = Type.Object(
  { type: Type.Literal('switch'), switch: Switch },
  { $id: 'SwitchEvent' }
)
export const SensorEvent = Type.Object(
  { type: Type.Literal('sensor'), sensor: Sensor },
  { $id: 'SensorEvent' }
)
export const ThrottleEvent = Type.Object(
  { type: Type.Literal('throttle'), throttle: Throttle },
  {
    $id: 'ThrottleEvent',
    description: 'A throttle changed. State `released` means it was removed.',
  }
)
export const TrainEvent = Type.Object(
  { type: Type.Literal('train'), train: TrainStatus },
  { $id: 'TrainEvent' }
)
export const LightsEvent = Type.Object(
  { type: Type.Literal('lights'), lights: LightsStatus },
  { $id: 'LightsEvent' }
)
export const StatusEvent = Type.Object(
  { type: Type.Literal('status'), status: Status },
  { $id: 'StatusEvent', description: 'Sent every 5 s.' }
)

export const Event = Type.Union(
  [
    PacketEvent,
    TransmitEvent,
    PowerEvent,
    SlotEvent,
    SwitchEvent,
    SensorEvent,
    ThrottleEvent,
    TrainEvent,
    LightsEvent,
    StatusEvent,
  ],
  { $id: 'Event' }
)
export type Event = Static<typeof Event>

export const Message = Type.Union([Snapshot, Event], { $id: 'Message' })
export type Message = Static<typeof Message>
