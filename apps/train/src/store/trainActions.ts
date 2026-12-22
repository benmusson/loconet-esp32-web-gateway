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
  trainLearnQuery,
  trainSettingsQuery,
} from '@loconet-web-gateway/common'

import { dispatch, liveState } from './live'
import { queryClient } from './queryClient'

function receive(train: TrainStatus) {
  dispatch({
    type: 'message',
    message: { type: 'train', train },
    receivedAt: Date.now(),
  })
}

/**
 * Start the timetable: trips between the stations. Also restarts a stalled train.
 */
export async function startTimetable() {
  receive(await gateway.startTrain())
}

/**
 * Finish the timetable gracefully: the train runs on to the next station and stops there.
 */
export async function finishTimetable() {
  receive(await gateway.finishTrain())
}

/**
 * Stop the train now, wherever it is.
 */
export async function stopTrain() {
  receive(await gateway.stopTrain())
}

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
export async function learnTrack() {
  queryClient.setQueryData(trainLearnQuery.queryKey, await gateway.learnTrain())
}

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

/**
 * Save the train configuration and keep what the gateway returns.
 * @param config The configuration to save.
 */
export async function saveSettings(config: TrainConfig) {
  queryClient.setQueryData(
    trainSettingsQuery.queryKey,
    await gateway.setTrainSettings(config)
  )
}

/**
 * Switch the track power on, so the train can run.
 */
export async function turnPowerOn() {
  await gateway.setPower({ state: 'on' })
}
