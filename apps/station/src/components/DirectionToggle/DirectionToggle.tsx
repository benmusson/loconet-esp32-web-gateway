/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Direction } from '@loconet-web-gateway/api'
import {
  ToggleGroup,
  type ToggleGroupItem,
  type ToggleSize,
} from '@loconet-web-gateway/ui'

const DIRECTIONS: ToggleGroupItem<Direction>[] = [
  { value: 'reverse', label: 'Reverse', icon: 'arrowLeft' },
  { value: 'forward', label: 'Forward', iconEnd: 'arrowRight' },
]

export interface DirectionToggleProps {
  value: Direction
  size?: ToggleSize
  'aria-label': string
  onValueChange: (direction: Direction) => void
}

/**
 * Reverse and Forward as a full-width pair, the current direction selected.
 */
export default function DirectionToggle(props: DirectionToggleProps) {
  return <ToggleGroup block items={DIRECTIONS} {...props} />
}
