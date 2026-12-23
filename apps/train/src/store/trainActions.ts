/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrainConfig,
  TrainDrive,
  TrainStatus,
} from '@loconet-web-gateway/api'
import {
  gateway,
  gatewayNow,
  lightsFunction,
  type TrainCommand,
  trainCommands,
  trainLearnQuery,
  trainSettingsQuery,
} from '@loconet-web-gateway/common'

import { dispatch, liveState } from './live'
import { saveInto } from './saveInto'

function receive(train: TrainStatus) {
  dispatch({ type: 'trainResponse', train, receivedAt: Date.now() })
}

/**
 * Start the timetable (which also restarts a stalled train), finish it at the next station, or stop the train now.
 * @param command What to tell the train.
 */
export async function commandTrain(command: TrainCommand) {
  receive(await trainCommands[command]())
}

/** Stop the train now, wherever it is. */
export const stopTrain = () => commandTrain('stop')

/**
 * Drive the train by hand. A speed or direction ends the timetable until it is started again.
 * @param drive The speed, direction and functions to set.
 */
export async function driveTrain(drive: TrainDrive) {
  receive(await gateway.driveTrain(drive))
}

/**
 * Learn the track: the gateway drives the train round twice and times every section on the second lap.
 */
export const learnTrack = saveInto(trainLearnQuery, () => gateway.learnTrain())

/**
 * Drive the train forward at its regular speed with its lights on, for a lap that tests or learns
 * the track spots.
 * @param config The train configuration.
 */
export async function driveLap(config: TrainConfig) {
  const number = lightsFunction(config.train)
  const lights = number === null ? undefined : { [String(number)]: true }
  await driveTrain({
    speed: config.timetable.regular_speed,
    direction: 'forward',
    functions: lights,
  })
}

/**
 * The gateway's clock now, as far as this browser can tell, in ms; 0 before it is known.
 */
export function gatewayClock(): number {
  return gatewayNow(liveState().clockOffset) ?? 0
}

/** Save the train configuration and keep what the gateway returns. */
export const saveSettings = saveInto(
  trainSettingsQuery,
  (config: TrainConfig) => gateway.setTrainSettings(config)
)

/**
 * Switch the track power on, so the train can run.
 */
export async function turnPowerOn() {
  await gateway.setPower({ state: 'on' })
}
