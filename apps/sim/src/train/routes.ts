import { errorReply, type Handler, reply } from '../http.ts'
import { isConfigShape, isConfigValid, isDriveRequest } from './validate.ts'
import type { TrainWorld } from './world.ts'

const INVALID_CONFIG =
  'Two zones share a sensor, or dwell_min_s is more than dwell_max_s'

const badRequest = (message: string) => errorReply(400, 'bad_request', message)

function saveSettings(world: TrainWorld, body: unknown) {
  if (!isConfigShape(body)) return badRequest('Not a train configuration')
  if (!isConfigValid(body)) return badRequest(INVALID_CONFIG)
  return reply(200, world.configure(body))
}

/**
 * The train's routes under `/api/train`.
 * @param world The simulated train.
 */
export const createTrainRoutes =
  (world: TrainWorld): Handler =>
  async ({ method, path, body }) => {
    const route = `${method} ${path}`
    if (route === 'GET /api/train') return reply(200, world.status())
    if (route === 'PATCH /api/train') {
      const request = await body()
      if (!isDriveRequest(request)) return badRequest('Not a drive request')
      return reply(202, world.drive(request))
    }
    if (route === 'POST /api/train/start') return reply(202, world.start())
    if (route === 'POST /api/train/finish') return reply(202, world.finish())
    if (route === 'POST /api/train/stop') return reply(202, world.stop())
    if (route === 'GET /api/train/settings') {
      return reply(200, world.settings())
    }
    if (route === 'PUT /api/train/settings') {
      return saveSettings(world, await body())
    }
    return undefined
  }
