/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

import { gateway } from './gateway'

/** What the train can be told to do as a whole: start the timetable, finish it at the next station, or stop now. */
export type TrainCommand = 'start' | 'finish' | 'stop'

/** The request for each train command, resolving to the train as the gateway then has it. */
export const trainCommands: Record<TrainCommand, () => Promise<TrainStatus>> = {
  start: () => gateway.startTrain(),
  finish: () => gateway.finishTrain(),
  stop: () => gateway.stopTrain(),
}
