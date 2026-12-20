import { sendPacket } from './bus.ts'

const BUSY_INTERVAL_MS = 250
const SENSORS = 16

const busyPacket = (count: number) => {
  const address = (count % SENSORS) + 1
  const state = count % 2 ? 'off' : 'on'
  sendPacket(
    0xb2,
    'INPUT_REP',
    [0xb2, ((address - 1) >> 1) & 0x7f, state === 'on' ? 0x70 : 0x60, 0x3d],
    { address, source: 'aux', state }
  )
}

/** Fill the bus with sensor reports from other devices, four a second, as a busy layout would. */
export function startBusyTraffic(): void {
  let count = 0
  setInterval(() => busyPacket(count++), BUSY_INTERVAL_MS)
}
