/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { trainButtons } from '@loconet-web-gateway/common'

import functionIcon from '../../../../utils/functionIcon'

export type TrainSound = 'bell' | 'whistle' | 'puff'

/**
 * What to show at the engine while a hold button is pressed: rings for a bell, a burst of steam
 * for a whistle or horn, and a puff for anything else.
 * @param train The train status, whose function states say which buttons are held.
 * @param config The train configuration.
 * @returns The effect, or null when no hold button is pressed.
 */
export default function trainSound(
  train: TrainStatus,
  config: TrainConfig
): TrainSound | null {
  const held = trainButtons(config).filter(
    (button) => button.momentary && train.functions[button.number]
  )
  if (held.length === 0) return null
  const icons = held.map((button) => functionIcon(button.label))
  if (icons.includes('bell')) return 'bell'
  if (icons.includes('megaphone')) return 'whistle'
  return 'puff'
}
