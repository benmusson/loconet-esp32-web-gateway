/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Packet,
  Power,
  Sensor,
  Switch,
  SwitchDirection,
} from '@loconet-web-gateway/api'

import { now } from './clock.ts'
import { broadcast } from './webSocket.ts'

export type PowerState = Power['state']
export type SensorState = Sensor['state']

const OPCODES = {
  GPOFF: 0x82,
  GPON: 0x83,
  IDLE: 0x85,
  LOCO_SPD: 0xa0,
  LOCO_DIRF: 0xa1,
  SW_REQ: 0xb0,
  INPUT_REP: 0xb2,
  RQ_SL_DATA: 0xbb,
}

/** The name of an opcode the simulator sends. */
export type OpcodeName = keyof typeof OPCODES

const POWER_OPCODES: Record<PowerState, OpcodeName> = {
  on: 'GPON',
  off: 'GPOFF',
  emergency_stop: 'IDLE',
  unknown: 'IDLE',
}

const PACKET_HISTORY = 64
const SWITCH_MOTOR_MS = 300
const SW_REQ_CLOSED = 0x20
const SW_REQ_ON = 0x10

/** Track power. */
export const power: Power = { state: 'on', updated_ms: 0 }

/** The last reported state of each sensor. */
export const sensors = new Map<number, Sensor>()

/** The last known direction of each switch. */
export const switches = new Map<number, Switch>([
  [12, { address: 12, direction: 'closed', updated_ms: 0 }],
  [13, { address: 13, direction: 'thrown', updated_ms: 0 }],
])

/** The most recent packets, oldest first. */
export const packets: Packet[] = []

/** Packets seen and sent on the bus. */
export const counters = { received: 0, sent: 0 }

/** Whether track power is on. */
export const isPowered = () => power.state !== 'off'

const hex = (bytes: number[]) =>
  bytes
    .map((byte) => byte.toString(16).toUpperCase().padStart(2, '0'))
    .join(' ')

const withChecksum = (bytes: number[]) => [
  ...bytes,
  0xff ^ bytes.reduce((sum, byte) => sum ^ byte, 0),
]

/**
 * Put a packet on the simulated bus and tell the clients about it.
 * @param name The opcode's name.
 * @param data The bytes between the opcode and the checksum.
 * @param fields The decoded fields.
 * @param sent Whether the gateway sent it rather than heard it.
 */
export function sendPacket(
  name: OpcodeName,
  data: number[],
  fields: Record<string, unknown>,
  sent = false
): void {
  if (!isPowered() && name === 'LOCO_SPD') return
  const opcode = OPCODES[name]
  const bytes = hex(withChecksum([opcode, ...data]))
  const packet = { ts: now(), opcode, name, bytes, fields }
  packets.push(packet)
  if (packets.length > PACKET_HISTORY) packets.shift()
  counters.received++
  broadcast({ type: 'packet', packet })
  if (!sent) return
  counters.sent++
  broadcast({ type: 'transmit', ts: now(), result: 'ok', packet })
}

/**
 * Put a sensor report on the bus.
 * @param address The sensor's address.
 * @param state Whether it is occupied.
 * @param source Which of the detector's inputs reported it.
 */
export function sendInputRep(
  address: number,
  state: SensorState,
  source: Sensor['source']
): void {
  sendPacket(
    'INPUT_REP',
    [((address - 1) >> 1) & 0x7f, state === 'on' ? 0x70 : 0x60],
    { address, source, state }
  )
}

/**
 * Record a sensor report and tell the clients.
 * @param address The sensor's address.
 * @param state Whether it is occupied.
 * @param at When it changed.
 */
export function reportSensor(
  address: number,
  state: SensorState,
  at: number
): void {
  const sensor: Sensor = { address, source: 'switch', state, updated_ms: at }
  sensors.set(address, sensor)
  broadcast({ type: 'sensor', sensor })
}

/**
 * Switch track power and tell the clients.
 * @param state The new power state.
 */
export function setPower(state: PowerState): void {
  Object.assign(power, { state, updated_ms: now() })
  sendPacket(POWER_OPCODES[state], [], {}, true)
  broadcast({ type: 'power', power })
}

/**
 * Throw or close a switch, reporting it after the turnout motor's delay.
 * @param address The switch's address.
 * @param direction Where to set it.
 */
export function throwSwitch(address: number, direction: SwitchDirection): void {
  setTimeout(() => {
    const change: Switch = { address, direction, updated_ms: now() }
    switches.set(address, change)
    const sw1 = (address - 1) & 0x7f
    const sw2 =
      ((address - 1) >> 7) |
      (direction === 'closed' ? SW_REQ_CLOSED : 0) |
      SW_REQ_ON
    sendPacket('SW_REQ', [sw1, sw2], { address, direction, output: 'on' }, true)
    broadcast({ type: 'switch', switch: change })
  }, SWITCH_MOTOR_MS)
}
