import {
  type Direction,
  type PowerState,
  power,
  sensors,
  setPower,
  switches,
  throwSwitch,
} from './bus.ts'
import { type Handler, reply } from './http.ts'
import { trainSlot } from './train/index.ts'

const SLOT_COUNT = 119

const addressIn = (path: string) => Number(path.split('/').pop())

/** Track power, slots, switches and sensors. */
export const handleLayout: Handler = async ({ method, path, body }) => {
  if (path === '/api/power' && method === 'GET') return reply(200, power)
  if (path === '/api/power' && method === 'PUT') {
    const { state } = (await body()) as { state: PowerState }
    setPower(state)
    return reply(202, power)
  }
  if (path === '/api/slots') return reply(200, [trainSlot()])
  if (path === '/api/slots/scan') return reply(202, { slots: SLOT_COUNT })
  if (path === '/api/switches') return reply(200, [...switches.values()])
  if (path.startsWith('/api/switches/') && method === 'PUT') {
    const address = addressIn(path)
    const { direction } = (await body()) as { direction: Direction }
    throwSwitch(address, direction)
    return reply(202, { address, direction })
  }
  if (path === '/api/sensors') return reply(200, [...sensors.values()])
  return undefined
}
