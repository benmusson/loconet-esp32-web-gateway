import type { Direction, TrainStatus } from '@loconet-gateway/api'
import { gateway } from '@loconet-gateway/common'

import { gatewayStore } from '../../store'
import oppositeDirection from '../../utils/oppositeDirection'
import type { TrainCommand } from '../../utils/paletteCommands'
import type { PaletteResult } from './runPaletteAction'

const words: Record<Exclude<TrainCommand, 'reverse'>, string> = {
  start: 'Started the Christmas Train',
  finish: 'The train finishes at the next station',
  stop: 'Stopped the Christmas Train',
}

const headings: Record<Direction, string> = {
  forward: 'The train heads forward, driven by hand',
  reverse: 'The train heads in reverse, driven by hand',
}

const requests = {
  start: gateway.startTrain,
  finish: gateway.finishTrain,
  stop: gateway.stopTrain,
}

async function apply(request: Promise<TrainStatus>): Promise<void> {
  gatewayStore.dispatch({ type: 'trainResponse', train: await request })
}

async function reverse(): Promise<PaletteResult> {
  const before = gatewayStore.getState().train?.direction ?? 'forward'
  const direction = oppositeDirection(before)
  await apply(gateway.driveTrain({ direction }))
  return {
    message: headings[direction],
    undo: () => apply(gateway.driveTrain({ direction: before })),
  }
}

/**
 * Start, finish, stop or reverse the train from the command palette and say what it did.
 * Reversing drives it by hand and can be undone.
 * @param command The train command.
 */
export default async function runTrainCommand(
  command: TrainCommand
): Promise<PaletteResult> {
  if (command === 'reverse') return reverse()
  await apply(requests[command]())
  return { message: words[command] }
}
