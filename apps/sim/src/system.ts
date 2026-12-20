import { errorReply, type Handler, reply } from './http.ts'
import { status } from './status.ts'

const LOG = [
  'I (601) main: LocoNet Web Gateway starting',
  'I (801) gateway: LocoNet started, throttle ID 4080',
  '',
].join('\n')

/** Status and the system routes. */
export const handleSystem: Handler = ({ path }) => {
  if (path === '/api/status') return reply(200, status())
  if (path === '/api/system/network') {
    return reply(200, { ssid: 'Home', hostname: 'loconet-gw' })
  }
  if (path === '/api/system/log') return { status: 200, text: LOG }
  if (path === '/api/system/crash-dump') {
    return errorReply(404, 'not_found', 'No crash dump is stored')
  }
  if (path === '/api/system/restart') return reply(202)
  return undefined
}
