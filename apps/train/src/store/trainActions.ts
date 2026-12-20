import type { TrainConfig, TrainDrive, TrainStatus } from '@loconet-gateway/api'
import { gateway } from '@loconet-gateway/common'

import { settingsResource } from './resources'
import { trainStore } from './trainStore'

function receive(train: TrainStatus) {
  trainStore.dispatch({
    type: 'message',
    message: { type: 'train', train },
    receivedAt: Date.now(),
  })
}

/**
 * Start the show: attract mode from station to station. Also restarts a stalled train.
 */
export async function startShow() {
  const train = await gateway.startTrain()
  receive(train)
}

/**
 * Finish the show gracefully: the train runs on to the next station and parks there.
 */
export async function finishShow() {
  receive(await gateway.finishTrain())
}

/**
 * Stop the train now, wherever it is.
 */
export async function stopTrain() {
  const train = await gateway.stopTrain()
  receive(train)
}

/**
 * Drive the train by hand, which ends the show until it is started again.
 * @param drive The speed and functions to set.
 */
export async function driveTrain(drive: TrainDrive) {
  const train = await gateway.driveTrain(drive)
  receive(train)
}

/**
 * Save the train configuration and keep what the gateway returns.
 * @param config The configuration to save.
 */
export async function saveSettings(config: TrainConfig) {
  settingsResource.set(await gateway.setTrainSettings(config))
}

/**
 * Switch the track power on, so the train can run.
 */
export async function turnPowerOn() {
  await gateway.setPower('on')
}
