/* SPDX-License-Identifier: GPL-3.0-or-later */
import Icon, { type IconName } from '../Icon'
import type { ToggleSize } from '../Toggle'
import '../Toggle/toggle.css'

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
  return (
    <fieldset
      className="ui-toggle-group"
      data-block={block || undefined}
      {...aria}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="ui-toggle"
          data-size={size}
          aria-pressed={item.value === value}
          aria-label={iconOnly ? item.label : undefined}
          title={iconOnly ? item.label : undefined}
          disabled={disabled}
          onClick={() => onValueChange(item.value)}
        >
          {item.icon && <Icon name={item.icon} />}
          {!iconOnly && item.label}
          {item.iconEnd && <Icon name={item.iconEnd} />}
        </button>
      ))}
    </fieldset>
  )
}
