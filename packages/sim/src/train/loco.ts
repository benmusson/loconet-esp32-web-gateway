/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Slot, Throttle } from '@loconet-web-gateway/api'
import { heldThrottle } from '../throttle.ts'
import { THROTTLE_ID } from '../throttleId.ts'
import { functionList, type TrainDriveOutput } from './core/index.ts'
import type { Link } from './link.ts'

/** The command station slot the train's loco is in. */
export const TRAIN_SLOT = 5

const SLOT_FUNCTIONS = 9
const UNKNOWN_SLOT_FUNCTIONS = 4

const stopped: TrainDriveOutput = {
  speed: 0,
  direction: 'forward',
  functions: 0,
}

/**
 * A throttle speed as the slot holds it, where 1 is an emergency stop.
 * @param drive What the loco was sent.
 */
export const slotSpeed = (drive: TrainDriveOutput) =>
  drive.speed ? drive.speed + 1 : 0

/**
 * The gateway's throttle driving the train, or null when it doesn't hold the loco.
 * @param address The loco address.
 * @param link The throttle.
 * @param sent What the loco was last sent.
 */
export function trainThrottle(
  address: number,
  link: Link,
  sent: TrainDriveOutput | null
): Throttle | null {
  if (link.state === 'none') return null
  const held = link.state === 'held'
  const drive = sent ?? stopped
  return heldThrottle(address, held ? TRAIN_SLOT : null, {
    state: held ? 'in_use' : 'requesting',
    speed: drive.speed,
    direction: drive.direction,
    functions: functionList(drive.functions),
  })
}

/**
 * The train's slot in the command station.
 * @param address The loco address.
 * @param sent What the loco was last sent.
 * @param powered Whether track power is on.
 * @param now The gateway's clock.
 */
export function trainSlot(
  address: number,
  sent: TrainDriveOutput | null,
  powered: boolean,
  now: number
): Slot {
  const drive = sent ?? stopped
  return {
    slot: TRAIN_SLOT,
    status: {
      activity: 'in_use',
      consist: 'none',
      speed_steps: '128',
      advanced_consisting: false,
    },
    address,
    speed: slotSpeed(drive),
    direction: drive.direction,
    functions: [
      ...functionList(drive.functions).slice(0, SLOT_FUNCTIONS),
      ...Array.from({ length: UNKNOWN_SLOT_FUNCTIONS }, () => null),
    ],
    track: {
      power: powered,
      running: true,
      loconet_1_1: true,
      programming_busy: false,
    },
    throttle_id: THROTTLE_ID,
    updated_ms: now,
  }
}
