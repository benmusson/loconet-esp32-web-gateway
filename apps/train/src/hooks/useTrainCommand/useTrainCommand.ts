/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMutation } from '@tanstack/react-query'

import {
  finishTimetable,
  startTimetable,
  stopTrain,
  turnPowerOn,
} from '../../store'

const COMMANDS = {
  start: startTimetable,
  finish: finishTimetable,
  stop: stopTrain,
  power: turnPowerOn,
}

export type TrainCommand = keyof typeof COMMANDS

/**
 * Send the train one of its commands: start or finish the timetable, stop now, or switch the
 * track power on. Commands share one queue, so they reach the gateway in the order given.
 */
export default function useTrainCommand() {
  return useMutation({
    mutationKey: ['train', 'command'],
    scope: { id: 'train-command' },
    mutationFn: (command: TrainCommand) => COMMANDS[command](),
  })
}
