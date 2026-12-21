/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Power } from '@loconet-web-gateway/api'
import type { PowerCommand } from '@loconet-web-gateway/common'

export interface PowerLook {
  label: string
  action: string
  actionLabel: string
  command: PowerCommand
}

const labels: Record<Power['state'], string> = {
  on: 'Track on',
  off: 'Track off',
  emergency_stop: 'Stopped',
  unknown: 'Power unknown',
}

/**
 * What the power button says for a track power state and the command it sends.
 * @param state The track power state.
 */
export default function powerLook(state: Power['state']): PowerLook {
  const on = state === 'on'
  return {
    label: labels[state],
    action: on ? 'Turn off' : 'Turn on',
    actionLabel: on ? 'Switch track power off' : 'Switch track power on',
    command: on ? 'off' : 'on',
  }
}
