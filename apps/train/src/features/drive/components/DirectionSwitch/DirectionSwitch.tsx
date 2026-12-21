/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'
import { ToggleGroup, type ToggleGroupItem } from '@loconet-web-gateway/ui'

export interface DirectionSwitchProps {
  direction: Direction
  disabled: boolean
  onChange: (direction: Direction) => void
}

const DIRECTIONS: ToggleGroupItem<Direction>[] = [
  { value: 'reverse', label: 'Backward', icon: 'arrowLeft' },
  { value: 'forward', label: 'Forward', iconEnd: 'arrowRight' },
]

/**
 * The reverser: which way the train goes round the loop, backward on the left and forward on
 * the right, each with its arrow pointing that way.
 */
export default function DirectionSwitch({
  direction,
  disabled,
  onChange,
}: DirectionSwitchProps) {
  return (
    <ToggleGroup
      aria-label="Direction"
      size="lg"
      block
      value={direction}
      items={DIRECTIONS}
      disabled={disabled}
      onValueChange={onChange}
    />
  )
}
