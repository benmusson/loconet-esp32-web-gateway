/* SPDX-License-Identifier: GPL-3.0-or-later */

import { gateway, type PowerCommand } from '@loconet-web-gateway/common'

import { acquire, driveThrottle, liveState, release } from '../../../../store'
import functionChange from '../../../../utils/functionChange'
import pagePath from '../../../shell/utils/pagePath'
import type { PaletteAction } from '../../utils/paletteCommands'
import runTrainCommand from './runTrainCommand'

export interface PaletteResult {
  message: string
  undo?: () => Promise<unknown>
}

const powerWords: Record<PowerCommand, string> = {
  on: 'Track power on',
  off: 'Track power off',
  emergency_stop: 'Stopped all locos',
}

/**
 * Carry out a command palette action and say what it did; switch and power changes can be undone.
 * @param action The chosen action.
 * @param open Opens a page of the app by its path.
 */
export default async function runPaletteAction(
  action: PaletteAction,
  open: (path: string) => void
): Promise<PaletteResult> {
  const state = liveState()
  switch (action.kind) {
    case 'page':
      open(pagePath(action.page))
      return { message: `Opened ${action.page}` }
    case 'drive':
      await acquire(action.address, false)
      open('/throttles')
      return { message: `Driving loco ${action.address}` }
    case 'release':
      await release(action.address)
      return { message: `Released loco ${action.address}` }
    case 'function': {
      const throttle = state.throttles[action.address]
      if (!throttle) await acquire(action.address, false)
      const on = !(throttle?.functions[action.number] ?? false)
      await driveThrottle(action.address, functionChange(action.number, on))
      return {
        message: `F${action.number} ${on ? 'on' : 'off'} on loco ${action.address}`,
      }
    }
    case 'switch': {
      const before = state.switches[action.address]?.direction
      await gateway.setSwitch(action.address, { direction: action.direction })
      return {
        message: `${action.direction === 'thrown' ? 'Threw' : 'Closed'} switch ${action.address}`,
        undo:
          before && before !== action.direction
            ? () => gateway.setSwitch(action.address, { direction: before })
            : undefined,
      }
    }
    case 'power': {
      const before = state.power.state
      await gateway.setPower({ state: action.command })
      return {
        message: powerWords[action.command],
        undo:
          before !== 'unknown' && before !== action.command
            ? () => gateway.setPower({ state: before })
            : undefined,
      }
    }
    case 'train':
      return runTrainCommand(action.command)
  }
}
