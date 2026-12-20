import { isPowered, sendPacket } from '../bus.ts'
import { clockText, now } from '../clock.ts'
import { hasFlag } from '../options.ts'
import { broadcast } from '../webSocket.ts'
import { config, nextZone, showState, zones } from './settings.ts'

export type TrainState =
  | 'stopped'
  | 'starting'
  | 'locating'
  | 'running'
  | 'approaching'
  | 'dwelling'
  | 'stalled'

interface ZoneStat {
  entered_ms: number | null
  last_trip_ms: number | null
  average_trip_ms: number | null
}

const SLOT = 5
const FUNCTION_COUNT = 29

/** States in which the train is meant to be rolling. */
export const MOVING: TrainState[] = ['running', 'approaching', 'locating']

/** The train as the app sees it, less the parts worked out on demand. */
export const train = {
  state: 'stopped' as TrainState,
  mode: 'manual' as 'manual' | 'attract',
  zone: (hasFlag('unknown') ? null : 1) as number | null,
  speed: 0,
  functions: Array.from({ length: FUNCTION_COUNT }, () => false),
  laps: 0,
  running_ms: 0,
  message: null as string | null,
  finishing: false,
  last_lap_ms: null as number | null,
  best_lap_ms: null as number | null,
  average_lap_ms: null as number | null,
  problem: null as string | null,
}

/** Bookkeeping the app never sees: timers, progress through the zone and trip timing. */
export const run = {
  stats: null as ZoneStat[] | null,
  tripValid: false,
  lapStart: null as number | null,
  progress: 0,
  deadline: 0,
  leaveAt: 0,
  stopAt: 0,
  pending: 0,
}

if (hasFlag('stalled')) {
  Object.assign(train, {
    state: 'stalled',
    zone: 3,
    message: "Stopped: the train didn't reach Toy Shop in time",
  })
}

/** Trip timings per zone, started fresh when the zones change. */
export const zoneStats = () => {
  run.stats ??= zones().map(() => ({
    entered_ms: null,
    last_trip_ms: null,
    average_trip_ms: null,
  }))
  return run.stats
}

/** The train as `GET /api/train` and the train event carry it. */
export const trainView = () => ({
  ...train,
  zones: zoneStats(),
  next_zone: train.zone === null ? null : nextZone(train.zone),
  departs_in_ms:
    train.state === 'dwelling' ? Math.max(0, run.leaveAt - now()) : null,
  time: clockText(),
  show: showState(),
})

/** Tell the clients about the train. */
export const sendTrain = () => broadcast({ type: 'train', train: trainView() })

const slotSpeed = () => (train.speed ? train.speed + 1 : 0)

/** The train's slot in the command station. */
export const trainSlot = () => ({
  slot: SLOT,
  status: {
    activity: 'in_use',
    consist: 'none',
    speed_steps: '128',
    advanced_consisting: false,
  },
  address: config().address,
  speed: slotSpeed(),
  direction: 'forward',
  functions: [...train.functions.slice(0, 9), null, null, null, null],
  track: {
    power: isPowered(),
    running: true,
    loconet_1_1: true,
    programming_busy: false,
  },
  throttle_id: 4080,
  updated_ms: now(),
})

/** The gateway's throttle driving the train. */
export const trainThrottle = () => ({
  address: config().address,
  state: 'in_use',
  error: null,
  slot: SLOT,
  speed: train.speed,
  emergency_stop: false,
  direction: 'forward',
  functions: train.functions,
  speed_steps: '128',
})

/**
 * Set the train's speed, telling the bus and the clients when it changes.
 * @param speed The new speed step.
 */
export function setSpeed(speed: number): void {
  if (train.speed !== speed) {
    train.speed = speed
    sendPacket(
      0xa0,
      'LOCO_SPD',
      [0xa0, SLOT, slotSpeed(), 0x5c],
      { slot: SLOT, speed: slotSpeed() },
      true
    )
    broadcast({ type: 'throttle', throttle: trainThrottle() })
    broadcast({ type: 'slot', slot: trainSlot() })
  }
  if (speed === 0) run.tripValid = run.tripValid && train.state === 'dwelling'
}

/** Send the train's functions on the bus and tell the clients. */
export function sendFunctions(): void {
  setTimeout(() => broadcast({ type: 'slot', slot: trainSlot() }), 0)
  const on = train.functions
    .map((isOn, number) => (isOn ? number : -1))
    .filter((number) => number >= 0 && number <= 4)
  sendPacket(
    0xa1,
    'LOCO_DIRF',
    [0xa1, SLOT, 0x30, 0x6d],
    { slot: SLOT, direction: 'forward', functions_on: on },
    true
  )
}

/**
 * Turn the train's lights on or off when it has a lights function.
 * @param on Whether the lights should be on.
 */
export function setLights(on: boolean): void {
  const lights = config().lights_function
  if (lights !== null) train.functions[lights] = on
}

/** Forget the trip and lap being timed. */
export function forgetTiming(): void {
  run.tripValid = false
  run.lapStart = null
}
