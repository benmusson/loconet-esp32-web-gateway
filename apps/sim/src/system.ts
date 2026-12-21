import { errorReply, type Handler, reply } from './http.ts'
import { status } from './status.ts'

const LOG = [
  'I (601) main: LocoNet Web Gateway starting',
  'I (801) gateway: LocoNet started, throttle ID 4080',
  '',
].join('\n')
const FIRMWARE = { bytes: 1_245_184, partition: 'ota_1' }

/** Status and the system routes. */
export const handleSystem: Handler = ({ method, path }) => {
  if (path === '/api/status') return reply(200, status())
  if (path === '/api/system/network' && method === 'PUT') return reply(202)
  if (path === '/api/system/network') {
    return reply(200, { ssid: 'Home', hostname: 'loconet-gw' })
  }
  if (path === '/api/system/firmware') return reply(202, FIRMWARE)
  if (path === '/api/system/log') return { status: 200, text: LOG }
  if (path === '/api/system/crash-dump' && method === 'DELETE') {
    return reply(204)
  }
  if (path === '/api/system/crash-dump') {
    return errorReply(404, 'not_found', 'No crash dump is stored')
  }
  if (path === '/api/system/restart') return reply(202)
  return undefined
}
