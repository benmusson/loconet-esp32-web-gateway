import { isPowered, reportSensor, sendPacket } from '../bus.ts'
import { now } from '../clock.ts'
import { hasFlag } from '../options.ts'
import { broadcast } from '../webSocket.ts'
import type { TrainDriveOutput } from './core/index.ts'
import { functionList } from './core/index.ts'
import { createTrainRoutes } from './routes.ts'
import { createTrainWorld } from './world.ts'

const SLOT = 5
const LOCO_SPD = 0xa0
const LOCO_DIRF = 0xa1
const INPUT_REP = 0xb2
const DIRF_FUNCTIONS = 5

function sendSensor(address: number, on: boolean) {
  const state = on ? 'on' : 'off'
  reportSensor(address, state, now())
  sendPacket(
    INPUT_REP,
    'INPUT_REP',
    [INPUT_REP, ((address - 1) >> 1) & 0x7f, on ? 0x70 : 0x60, 0x3d],
    { address, source: 'switch', state }
  )
}

function sendDrive(drive: TrainDriveOutput) {
  const speed = drive.speed ? drive.speed + 1 : 0
  sendPacket(
    LOCO_SPD,
    'LOCO_SPD',
    [LOCO_SPD, SLOT, speed, 0x5c],
    { slot: SLOT, speed },
    true
  )
  const on = functionList(drive.functions)
    .slice(0, DIRF_FUNCTIONS)
    .flatMap((isOn, number) => (isOn ? [number] : []))
  sendPacket(
    LOCO_DIRF,
    'LOCO_DIRF',
    [LOCO_DIRF, SLOT, 0x30, 0x6d],
    { slot: SLOT, direction: drive.direction, functions_on: on },
    true
  )
  sendThrottle()
  broadcast({ type: 'slot', slot: world.slot() })
}

function sendThrottle() {
  const throttle = world.throttle()
  if (throttle) broadcast({ type: 'throttle', throttle })
}

const world = createTrainWorld({
  flags: hasFlag,
  now,
  clock: () => new Date(),
  powered: isPowered,
  io: {
    sensor: sendSensor,
    drive: sendDrive,
    throttle: sendThrottle,
    train: (train) => broadcast({ type: 'train', train }),
  },
})

/** Move the simulated train on; called every 100 ms. */
export const tickTrain = world.tick

/** The train's routes under `/api/train`. */
export const handleTrain = createTrainRoutes(world)

/** The train as `GET /api/train` and the train event carry it. */
export const trainView = world.status

/** The train's slot in the command station. */
export const trainSlot = world.slot

/** The gateway's throttle driving the train, or null when it doesn't hold the loco. */
export const trainThrottle = world.throttle
