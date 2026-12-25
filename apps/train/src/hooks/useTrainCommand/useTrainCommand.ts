/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainCommand as GatewayTrainCommand } from '@loconet-web-gateway/common'
import { useMutation } from '@tanstack/react-query'

import { commandTrain, turnPowerOn } from '../../store'

export type TrainCommand = GatewayTrainCommand | 'power'

/**
 * Send the train one of its commands: start or finish the timetable, stop now, or switch the
 * track power on. Commands share one queue, so they reach the gateway in the order given.
 */
export default function useTrainCommand() {
  return useMutation({
    mutationKey: ['train', 'command'],
    scope: { id: 'train-command' },
    mutationFn: (command: TrainCommand) =>
      command === 'power' ? turnPowerOn() : commandTrain(command),
  })
}
