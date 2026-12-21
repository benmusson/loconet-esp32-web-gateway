import {
  type Direction,
  type PowerState,
  power,
  sensors,
  setPower,
  switches,
  throwSwitch,
} from './bus.ts'
import { errorReply, type Handler, reply } from './http.ts'
import { trainSlot } from './train/index.ts'

const SLOT_COUNT = 119
const POWER_STATES = ['on', 'off', 'emergency_stop']

const addressIn = (path: string) => Number(path.split('/').pop())

const notSeen = (what: string) =>
  errorReply(404, 'not_found', `${what} hasn't been seen on the bus`)

function changePower(state: PowerState) {
  if (!POWER_STATES.includes(state)) {
    return errorReply(400, 'bad_request', 'Not a power state')
  }
  setPower(state)
  return reply(202, power)
}

function getSlot(number: number) {
  const slot = trainSlot()
  return number === slot.slot ? reply(200, slot) : notSeen(`Slot ${number}`)
}

function getSwitch(address: number) {
  const known = switches.get(address)
  return known ? reply(200, known) : notSeen(`Switch ${address}`)
}

/** Track power, slots, switches and sensors. */
export const handleLayout: Handler = async ({ method, path, body }) => {
  if (path === '/api/power' && method === 'GET') return reply(200, power)
  if (path === '/api/power' && method === 'PUT') {
    return changePower(((await body()) as { state: PowerState }).state)
  }
  if (path === '/api/slots') return reply(200, [trainSlot()])
  if (path === '/api/slots/scan') return reply(202, { slots: SLOT_COUNT })
  if (path.startsWith('/api/slots/')) return getSlot(addressIn(path))
  if (path === '/api/switches') return reply(200, [...switches.values()])
  if (path.startsWith('/api/switches/') && method === 'GET') {
    return getSwitch(addressIn(path))
  }
  if (path.startsWith('/api/switches/') && method === 'PUT') {
    const address = addressIn(path)
    const { direction } = (await body()) as { direction: Direction }
    throwSwitch(address, direction)
    return reply(202, { address, direction })
  }
  if (path === '/api/sensors') return reply(200, [...sensors.values()])
  return undefined
}
