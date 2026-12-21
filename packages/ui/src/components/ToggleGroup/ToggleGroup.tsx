/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import {
  mergeProps,
  useHover,
  useToggleButtonGroup,
  useToggleButtonGroupItem,
} from 'react-aria'
import { type ToggleGroupState, useToggleGroupState } from 'react-stately'

import letPressPropagate from '../../utils/letPressPropagate'
import Icon, { type IconName } from '../Icon'
import '../Toggle/toggle.css'

export type ToggleSize = 'sm' | 'md' | 'lg'

export interface ToggleGroupItem<T extends string> {
  value: T
  label: string
  icon?: IconName
  iconEnd?: IconName
}

export interface ToggleGroupProps<T extends string> {
  value: T | null
  items: ToggleGroupItem<T>[]
  size?: ToggleSize
  block?: boolean
  iconOnly?: boolean
  disabled?: boolean
  'aria-label': string
  onValueChange: (value: T) => void
}

function ToggleItem<T extends string>({
  item,
  state,
  size,
  iconOnly,
}: {
  item: ToggleGroupItem<T>
  state: ToggleGroupState
  size: ToggleSize
  iconOnly?: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const { buttonProps, isPressed, isSelected, isDisabled } =
    useToggleButtonGroupItem(
      { id: item.value, onPressStart: letPressPropagate },
      state,
      ref
    )
  const { hoverProps, isHovered } = useHover({ isDisabled })
  return (
    <button
      ref={ref}
      className="ui-toggle"
      data-size={size}
      data-selected={isSelected || undefined}
      data-pressed={isPressed || undefined}
      data-hovered={isHovered || undefined}
      data-disabled={isDisabled || undefined}
      aria-label={iconOnly ? item.label : undefined}
      title={iconOnly ? item.label : undefined}
      {...mergeProps(buttonProps, hoverProps)}
    >
      {item.icon && <Icon name={item.icon} />}
      {!iconOnly && item.label}
      {item.iconEnd && <Icon name={item.iconEnd} />}
    </button>
  )
}

/**
 * A row of buttons of which one is selected. With `iconOnly`, labels become accessible names
 * and tooltips.
 */
export default function ToggleGroup<T extends string>({
  value,
  items,
  size = 'md',
  block,
  iconOnly,
  disabled,
  onValueChange,
  ...aria
}: ToggleGroupProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const group = {
    ...aria,
    selectionMode: 'single' as const,
    disallowEmptySelection: true,
    isDisabled: disabled,
    selectedKeys: value === null ? [] : [value],
    onSelectionChange: (keys: Set<string | number>) => {
      const [chosen] = keys
      if (chosen !== undefined && chosen !== value) onValueChange(chosen as T)
    },
  }
  const state = useToggleGroupState(group)
  const { groupProps } = useToggleButtonGroup(group, state, ref)
  return (
    <div
      ref={ref}
      className="ui-toggle-group"
      data-block={block || undefined}
      {...groupProps}
    >
      {items.map((item) => (
        <ToggleItem
          key={item.value}
          item={item}
          state={state}
          size={size}
          iconOnly={iconOnly}
        />
      ))}
    </div>
  )
}
