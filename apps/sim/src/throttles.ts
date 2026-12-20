import { type Handler, reply } from './http.ts'
import { trainThrottle } from './train/index.ts'
import { broadcast } from './webSocket.ts'

interface ThrottleChange {
  speed?: number
  direction?: 'forward' | 'reverse'
  functions?: boolean[]
}

interface ThrottlePatch {
  speed?: number
  direction?: 'forward' | 'reverse'
  functions?: Record<string, boolean>
}

const ACQUIRE_DELAY_MS = 600

const throttles = new Map<number, ThrottleChange>()

const throttle = (address: number) => ({
  address,
  state: 'in_use',
  error: null,
  slot: 7,
  speed: 0,
  emergency_stop: false,
  direction: 'forward',
  functions: Array.from({ length: 29 }, () => false),
  speed_steps: '128',
  ...throttles.get(address),
})

/** Every throttle the gateway holds, the train's first. */
export const allThrottles = () => [
  trainThrottle(),
  ...[...throttles.keys()].map(throttle),
]

function acquire(address: number) {
  throttles.set(address, {})
  setTimeout(
    () => broadcast({ type: 'throttle', throttle: throttle(address) }),
    ACQUIRE_DELAY_MS
  )
  return reply(202, { ...throttle(address), state: 'requesting', slot: null })
}

function drive(address: number, change: ThrottlePatch) {
  const functions = throttle(address).functions
  for (const [number, on] of Object.entries(change.functions ?? {})) {
    functions[Number(number)] = on
  }
  throttles.set(address, {
    ...throttles.get(address),
    ...(change.speed !== undefined ? { speed: change.speed } : {}),
    ...(change.direction ? { direction: change.direction } : {}),
    functions,
  })
  const driven = throttle(address)
  broadcast({ type: 'throttle', throttle: driven })
  return reply(202, driven)
}

function release(address: number) {
  throttles.delete(address)
  broadcast({
    type: 'throttle',
    throttle: { ...throttle(address), state: 'released' },
  })
  return reply(204)
}

/** The throttles under `/api/throttles`. */
export const handleThrottles: Handler = async ({ method, path, body }) => {
  if (path === '/api/throttles' && method === 'GET') {
    return reply(200, allThrottles())
  }
  if (path === '/api/throttles' && method === 'POST') {
    return acquire(((await body()) as { address: number }).address)
  }
  if (!path.startsWith('/api/throttles/')) return undefined
  const address = Number(path.split('/').pop())
  if (method === 'PATCH') {
    return drive(address, (await body()) as ThrottlePatch)
  }
  if (method === 'DELETE') return release(address)
  return undefined
}
