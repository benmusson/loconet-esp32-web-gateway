import type { ReactNode } from 'react'

import Icon, { type IconName } from '../Icon'
import type { ToggleSize } from '../Toggle'
import '../Toggle/toggle.css'

export interface ToggleGroupItem<T extends string> {
  value: T
  label: ReactNode
  icon?: IconName
  iconEnd?: IconName
}

export interface ToggleGroupProps<T extends string> {
  value: T | null
  items: ToggleGroupItem<T>[]
  size?: ToggleSize
  block?: boolean
  disabled?: boolean
  'aria-label': string
  onValueChange: (value: T) => void
}

/**
 * A row of buttons of which one is selected.
 */
export default function ToggleGroup<T extends string>({
  value,
  items,
  size = 'md',
  block,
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
          disabled={disabled}
          onClick={() => onValueChange(item.value)}
        >
          {item.icon && <Icon name={item.icon} />}
          {item.label}
          {item.iconEnd && <Icon name={item.iconEnd} />}
        </button>
      ))}
    </fieldset>
  )
}
