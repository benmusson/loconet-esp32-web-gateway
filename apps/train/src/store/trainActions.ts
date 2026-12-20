import type { TrainConfig, TrainDrive } from '@loconet-gateway/api'
import { gateway } from '@loconet-gateway/common'

import { settingsResource } from './resources'
import { trainStore } from './trainStore'

/**
 * Start the show: attract mode from station to station. Also restarts a stalled train.
 */
export async function startShow() {
  const train = await gateway.startTrain()
  trainStore.dispatch({ type: 'trainResponse', train })
}

/**
 * Stop the train.
 */
export async function stopTrain() {
  const train = await gateway.stopTrain()
  trainStore.dispatch({ type: 'trainResponse', train })
}

/**
 * Drive the train by hand, which ends the show until it is started again.
 * @param drive The speed and functions to set.
 */
export async function driveTrain(drive: TrainDrive) {
  const train = await gateway.driveTrain(drive)
  trainStore.dispatch({ type: 'trainResponse', train })
}

/**
 * Save the train configuration and keep what the gateway returns.
 * @param config The configuration to save.
 */
export async function saveSettings(config: TrainConfig) {
  settingsResource.set(await gateway.setTrainSettings(config))
}
