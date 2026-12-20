import { hashFor } from '@esp32-web/ui'
import { gateway, type PowerCommand } from '@loconet-gateway/common'

import { acquire, gatewayStore, release } from '../../store'
import functionChange from '../../utils/functionChange'
import type { PaletteAction } from '../../utils/paletteCommands'

export interface PaletteResult {
  message: string
  undo?: () => Promise<unknown>
}

const powerWords: Record<PowerCommand, string> = {
  on: 'Track power on',
  off: 'Track power off',
  emergency_stop: 'Stopped all locos',
}

const trainWords = {
  start: 'Started the Christmas train',
  finish: 'The train parks at the next station',
  stop: 'Stopped the Christmas train',
}

/**
 * Carry out a command palette action and say what it did; switch and power changes can be undone.
 * @param action The chosen action.
 */
export default async function runPaletteAction(
  action: PaletteAction
): Promise<PaletteResult> {
  const state = gatewayStore.getState()
  switch (action.kind) {
    case 'page':
      location.hash = hashFor(action.page)
      return { message: `Opened ${action.page}` }
    case 'drive':
      await acquire(action.address, false)
      location.hash = hashFor('throttles')
      return { message: `Driving loco ${action.address}` }
    case 'release':
      await release(action.address)
      return { message: `Released loco ${action.address}` }
    case 'function': {
      const throttle = state.throttles[action.address]
      if (!throttle) await acquire(action.address, false)
      const on = !(throttle?.functions[action.number] ?? false)
      const updated = await gateway.driveThrottle(
        action.address,
        functionChange(action.number, on)
      )
      gatewayStore.dispatch({ type: 'throttleResponse', throttle: updated })
      return {
        message: `F${action.number} ${on ? 'on' : 'off'} on loco ${action.address}`,
      }
    }
    case 'switch': {
      const before = state.switches[action.address]?.direction
      await gateway.setSwitch(action.address, action.direction)
      return {
        message: `${action.direction === 'thrown' ? 'Threw' : 'Closed'} switch ${action.address}`,
        undo:
          before && before !== action.direction
            ? () => gateway.setSwitch(action.address, before)
            : undefined,
      }
    }
    case 'power': {
      const before = state.power.state
      await gateway.setPower(action.command)
      return {
        message: powerWords[action.command],
        undo:
          before !== 'unknown' && before !== action.command
            ? () => gateway.setPower(before)
            : undefined,
      }
    }
    case 'train': {
      const request = {
        start: gateway.startTrain,
        finish: gateway.finishTrain,
        stop: gateway.stopTrain,
      }[action.command]
      gatewayStore.dispatch({ type: 'trainResponse', train: await request() })
      return { message: trainWords[action.command] }
    }
  }
}
