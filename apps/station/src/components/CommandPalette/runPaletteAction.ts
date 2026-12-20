import { hashFor } from '@esp32-web/ui'
import { gateway } from '@loconet-gateway/common'

import { acquire, gatewayStore, release } from '../../store'
import functionChange from '../../utils/functionChange'
import type { PaletteAction } from '../../utils/paletteCommands'

/**
 * Carry out a command palette action.
 * @param action The chosen action.
 */
export default async function runPaletteAction(action: PaletteAction) {
  switch (action.kind) {
    case 'page':
      location.hash = hashFor(action.page)
      return
    case 'drive':
      await acquire(action.address, false)
      location.hash = hashFor('throttles')
      return
    case 'release':
      await release(action.address)
      return
    case 'function': {
      const throttle = gatewayStore.getState().throttles[action.address]
      if (!throttle) await acquire(action.address, false)
      const on = !(throttle?.functions[action.number] ?? false)
      const updated = await gateway.driveThrottle(
        action.address,
        functionChange(action.number, on)
      )
      gatewayStore.dispatch({ type: 'throttleResponse', throttle: updated })
      return
    }
    case 'switch':
      await gateway.setSwitch(action.address, action.direction)
      return
    case 'power':
      await gateway.setPower(action.command)
      return
    case 'train': {
      const request = {
        start: gateway.startTrain,
        finish: gateway.finishTrain,
        stop: gateway.stopTrain,
      }[action.command]
      gatewayStore.dispatch({ type: 'trainResponse', train: await request() })
    }
  }
}
