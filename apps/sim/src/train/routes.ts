import { now } from '../clock.ts'
import { errorReply, type Handler, reply } from '../http.ts'
import {
  config,
  saveConfig,
  settings,
  type TrainConfig,
  zones,
} from './settings.ts'
import {
  forgetTiming,
  MOVING,
  run,
  sendFunctions,
  sendTrain,
  setLights,
  setSpeed,
  train,
  trainView,
} from './state.ts'

interface TrainPatch {
  speed?: number
  functions?: Record<string, boolean>
}

const START_DELAY_MS = 700
const MANUAL_START_DELAY_MS = 500
const MANUAL_TIMEOUT_MS = 30000

const accepted = () => {
  sendTrain()
  return reply(202, trainView())
}

function start() {
  Object.assign(train, {
    state: 'starting',
    mode: 'attract',
    message: null,
    problem: null,
    finishing: false,
  })
  setLights(true)
  sendFunctions()
  run.stopAt = now() + START_DELAY_MS
  return accepted()
}

function finish() {
  const heading =
    train.mode === 'attract' &&
    MOVING.includes(train.state) &&
    zones().some((zone) => zone.station)
  if (heading) train.finishing = true
  else {
    Object.assign(train, { state: 'stopped', mode: 'manual', finishing: false })
    setSpeed(0)
  }
  return accepted()
}

function stop() {
  Object.assign(train, {
    state: 'stopped',
    mode: 'manual',
    finishing: false,
    problem: null,
    message: null,
  })
  forgetTiming()
  setSpeed(0)
  return accepted()
}

function drive(speed: number) {
  train.mode = 'manual'
  train.message = null
  const limited = Math.min(speed, config().speed_limit)
  if (limited === 0) {
    train.state = 'stopped'
    setSpeed(0)
  } else if ([...MOVING, 'dwelling'].includes(train.state)) {
    train.state = train.zone === null ? 'locating' : 'running'
    setSpeed(limited)
    run.deadline = now() + MANUAL_TIMEOUT_MS
  } else {
    train.state = 'starting'
    run.pending = limited
    run.stopAt = now() + MANUAL_START_DELAY_MS
  }
}

function patch(change: TrainPatch | null) {
  if (!change) return errorReply(400, 'bad_request', 'Bad JSON')
  for (const [number, on] of Object.entries(change.functions ?? {})) {
    train.functions[Number(number)] = on
  }
  if (change.functions) sendFunctions()
  if (change.speed !== undefined) drive(change.speed)
  return accepted()
}

function save(next: TrainConfig) {
  saveConfig(next)
  run.stats = null
  Object.assign(train, { state: 'stopped', mode: 'manual' })
  setSpeed(0)
  sendTrain()
  return reply(200, settings())
}

/** The train's routes under `/api/train`. */
export const handleTrain: Handler = async ({ method, path, body }) => {
  const route = `${method} ${path}`
  if (route === 'GET /api/train/settings') return reply(200, settings())
  if (route === 'PUT /api/train/settings') {
    return save((await body()) as TrainConfig)
  }
  if (route === 'POST /api/train/start') return start()
  if (route === 'POST /api/train/finish') return finish()
  if (route === 'POST /api/train/stop') return stop()
  if (route === 'PATCH /api/train') return patch((await body()) as TrainPatch)
  if (route === 'GET /api/train') return reply(200, trainView())
  return undefined
}
