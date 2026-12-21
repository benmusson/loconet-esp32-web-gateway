import { now } from './clock.ts'
import { broadcast } from './webSocket.ts'

/** A LocoNet packet as the monitor shows it. */
export interface Packet {
  ts: number
  opcode: number
  name: string
  bytes: string
  fields: Record<string, unknown>
}

export type PowerState = 'on' | 'off' | 'emergency_stop' | 'unknown'
export type Direction = 'closed' | 'thrown'

interface Sensor {
  address: number
  source: 'switch'
  state: 'on' | 'off'
  updated_ms: number
}

interface Switch {
  address: number
  direction: Direction
  updated_ms: number
}

const PACKET_HISTORY = 64
const LOCO_SPD = 0xa0

/** Track power. */
export const power = { state: 'on' as PowerState, updated_ms: 0 }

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

/**
 * Put a packet on the simulated bus and tell the clients about it.
 * @param opcode The packet's opcode.
 * @param name The opcode's name.
 * @param bytes The raw bytes.
 * @param fields The decoded fields.
 * @param sent Whether the gateway sent it rather than heard it.
 */
export function sendPacket(
  opcode: number,
  name: string,
  bytes: number[],
  fields: Record<string, unknown>,
  sent = false
): void {
  if (!isPowered() && opcode === LOCO_SPD) return
  const packet = { ts: now(), opcode, name, bytes: hex(bytes), fields }
  packets.push(packet)
  if (packets.length > PACKET_HISTORY) packets.shift()
  counters.received++
  broadcast({ type: 'packet', packet })
  if (!sent) return
  counters.sent++
  broadcast({ type: 'transmit', ts: now(), result: 'ok', packet })
}

/**
 * Record a sensor report and tell the clients.
 * @param address The sensor's address.
 * @param state Whether it is occupied.
 * @param at When it changed.
 */
export function reportSensor(
  address: number,
  state: 'on' | 'off',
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
  const [opcode, name] =
    state === 'on'
      ? [0x83, 'GPON']
      : state === 'off'
        ? [0x82, 'GPOFF']
        : [0x85, 'IDLE']
  sendPacket(opcode as number, name as string, [0x83, 0x7c], {}, true)
  broadcast({ type: 'power', power })
}

/**
 * Throw or close a switch, reporting it after the turnout motor's delay.
 * @param address The switch's address.
 * @param direction Where to set it.
 */
export function throwSwitch(address: number, direction: Direction): void {
  setTimeout(() => {
    const change: Switch = { address, direction, updated_ms: now() }
    switches.set(address, change)
    sendPacket(
      0xb0,
      'SW_REQ',
      [0xb0, address - 1, 0x30, 0x10],
      { address, direction, output: 'on' },
      true
    )
    broadcast({ type: 'switch', switch: change })
  }, 300)
}
