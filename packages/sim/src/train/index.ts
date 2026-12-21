/* SPDX-License-Identifier: GPL-3.0-or-later */

import { isPowered, reportSensor, sendInputRep, sendPacket } from '../bus.ts'
import { now } from '../clock.ts'
import { hasFlag } from '../options.ts'
import { wallClock } from '../wallClock.ts'
import { broadcast } from '../webSocket.ts'
import type { TrainDriveOutput } from './core/index.ts'
import { functionList } from './core/index.ts'
import { slotSpeed, TRAIN_SLOT } from './loco.ts'
import { createTrainWorld } from './world.ts'

const DIRF_FUNCTIONS = 5
const DIRF_REVERSE = 0x20
const DIRF_F0 = 0x10

function sendSensor(address: number, on: boolean) {
  const state = on ? 'on' : 'off'
  reportSensor(address, state, now())
  sendInputRep(address, state, 'switch')
}

const dirfByte = ({ direction, functions }: TrainDriveOutput) =>
  (direction === 'reverse' ? DIRF_REVERSE : 0) |
  (functions & 1 ? DIRF_F0 : 0) |
  ((functions >> 1) & 0x0f)

function sendDrive(drive: TrainDriveOutput) {
  const speed = slotSpeed(drive)
  sendPacket('LOCO_SPD', [TRAIN_SLOT, speed], { slot: TRAIN_SLOT, speed }, true)
  const on = functionList(drive.functions)
    .slice(0, DIRF_FUNCTIONS)
    .flatMap((isOn, number) => (isOn ? [number] : []))
  sendPacket(
    'LOCO_DIRF',
    [TRAIN_SLOT, dirfByte(drive)],
    { slot: TRAIN_SLOT, direction: drive.direction, functions_on: on },
    true
  )
  sendThrottle()
  broadcast({ type: 'slot', slot: trainWorld.slot() })
}

function sendThrottle() {
  const throttle = trainWorld.throttle()
  if (throttle) broadcast({ type: 'throttle', throttle })
}

/** The simulated train, reporting on the bus and to the clients. */
export const trainWorld = createTrainWorld({
  flags: hasFlag,
  now,
  clock: wallClock.date,
  powered: isPowered,
  io: {
    sensor: sendSensor,
    drive: sendDrive,
    throttle: sendThrottle,
    train: (train) => broadcast({ type: 'train', train }),
  },
})
