import { isPowered, reportSensor, sendPacket } from '../bus.ts'
import { now } from '../clock.ts'
import { hasFlag } from '../options.ts'
import { config, nextZone, zone } from './settings.ts'
import {
  forgetTiming,
  MOVING,
  run,
  sendFunctions,
  sendTrain,
  setLights,
  setSpeed,
  type TrainState,
  train,
  zoneStats,
} from './state.ts'

const ZONE_SECONDS = 5
const LOCATING_MS = 60000
const POWER_STALLS: TrainState[] = [...MOVING, 'dwelling', 'starting']

const rollingAverage = (average: number | null, value: number) =>
  average === null ? value : Math.round((average * 3 + value) / 4)

const cruise = () => Math.min(config().cruise_speed, config().speed_limit)

function timeTrip(previous: number | null, entered: number, at: number) {
  const stats = zoneStats()
  if (previous === null || nextZone(previous) !== entered) return
  const from = stats[previous - 1].entered_ms
  if (!run.tripValid || from === null) return
  const to = stats[entered - 1]
  to.last_trip_ms = at - from
  to.average_trip_ms = rollingAverage(to.average_trip_ms, at - from)
}

function completeLap(at: number) {
  train.laps++
  if (run.lapStart !== null) {
    const lap = at - run.lapStart
    train.last_lap_ms = lap
    train.best_lap_ms =
      train.best_lap_ms === null ? lap : Math.min(train.best_lap_ms, lap)
    train.average_lap_ms = rollingAverage(train.average_lap_ms, lap)
  }
  run.lapStart = at
}

function enterZone(entered: number, at: number) {
  const previous = train.zone
  train.zone = entered
  timeTrip(previous, entered, at)
  zoneStats()[entered - 1].entered_ms = at
  run.tripValid = true
  if (entered === 1 && previous !== null && previous !== 1) completeLap(at)
  const here = zone(entered)
  reportSensor(here.sensor, 'on', at)
  sendPacket(
    0xb2,
    'INPUT_REP',
    [0xb2, ((here.sensor - 1) >> 1) & 0x7f, 0x70, 0x3d],
    { address: here.sensor, source: 'switch', state: 'on' }
  )
  if (previous !== null) reportSensor(zone(previous).sensor, 'off', at)
  run.progress = 0
  if (train.mode === 'attract' && here.station) {
    train.state = 'approaching'
    setSpeed(Math.min(here.approach_speed, config().speed_limit))
    run.stopAt = at + here.stop_delay_s * 1000
  } else {
    train.state = 'running'
    if (train.mode === 'attract') setSpeed(cruise())
  }
  run.deadline = at + here.timeout_s * 1000
  sendTrain()
}

function stall(message: string, problem: string) {
  Object.assign(train, { state: 'stalled', message, problem })
  forgetTiming()
  setSpeed(0)
  sendTrain()
}

function roll(at: number, elapsed: number) {
  train.running_ms += elapsed
  if (!hasFlag('stall-soon') || train.laps < 1) {
    run.progress += ((elapsed / 1000) * (train.speed / 40)) / ZONE_SECONDS
  }
  if (run.progress >= 1) {
    enterZone(train.zone === null ? 1 : nextZone(train.zone), at)
    return
  }
  if (!run.deadline || at <= run.deadline) return
  const ahead = train.zone === null ? null : zone(nextZone(train.zone))
  stall(
    `Stopped: the train didn't reach ${ahead?.name ?? 'the next zone'} in time`,
    'stalled'
  )
}

function arrive(at: number) {
  if (train.finishing) {
    Object.assign(train, { state: 'stopped', mode: 'manual', finishing: false })
    if (config().lights_function !== null) {
      setLights(false)
      sendFunctions()
    }
    setSpeed(0)
    sendTrain()
    return
  }
  train.state = 'dwelling'
  setSpeed(0)
  run.leaveAt = at + zone(train.zone ?? 1).dwell_s * 1000
  sendTrain()
}

function depart(at: number) {
  train.state = 'running'
  setSpeed(config().cruise_speed)
  run.deadline = at + zone(train.zone ?? 1).timeout_s * 1000
  sendTrain()
}

function pullAway(at: number) {
  if (train.zone === null) {
    train.state = 'locating'
    run.deadline = at + LOCATING_MS
  } else {
    train.state = 'running'
    run.deadline = at + zone(train.zone).timeout_s * 1000
  }
  setSpeed(train.mode === 'attract' ? config().cruise_speed : run.pending)
  sendTrain()
}

let last = now()

/** Move the simulated train on; called every 100 ms. */
export function tickTrain(): void {
  const at = now()
  const elapsed = at - last
  last = at
  if (!isPowered() && POWER_STALLS.includes(train.state)) {
    train.finishing = false
    stall('Stopped: track power went off', 'power_off')
  }
  if (isPowered() && train.speed > 0 && MOVING.includes(train.state)) {
    roll(at, elapsed)
  }
  if (train.state === 'approaching' && at >= run.stopAt) arrive(at)
  if (train.state === 'dwelling' && at >= run.leaveAt) depart(at)
  if (train.state === 'starting' && at >= run.stopAt) pullAway(at)
}
