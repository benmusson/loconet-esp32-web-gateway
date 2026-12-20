import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../core/utils'
import { Icon, type IconName } from '../icons'
import styles from './styles.module.css'

const SIZES = { default: undefined, sm: styles.sm, lg: styles.lg }

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  variant?: 'default' | 'outline' | 'solid'
  size?: keyof typeof SIZES
}

export function Toggle({
  pressed,
  onPressedChange,
  variant = 'outline',
  size = 'default',
  className,
  ...rest
}: ToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        styles.toggle,
        variant !== 'default' && styles.outline,
        variant === 'solid' && styles.solid,
        SIZES[size],
        className,
      )}
      onClick={() => onPressedChange(!pressed)}
      {...rest}
    />
  )
}

export interface ToggleGroupItem<T extends string> {
  value: T
  label: ReactNode
  icon?: IconName
  iconPosition?: 'inline-start' | 'inline-end'
}

/** Single-choice segmented control. */
export function ToggleGroup<T extends string>({
  value,
  onValueChange,
  items,
  size = 'default',
  block,
  'aria-label': ariaLabel,
}: {
  value: T
  onValueChange: (value: T) => void
  items: ToggleGroupItem<T>[]
  size?: keyof typeof SIZES
  block?: boolean
  'aria-label'?: string
}) {
  return (
    <div className={styles.group} role="radiogroup" aria-label={ariaLabel} data-block={block || undefined}>
      {items.map((item) => {
        const glyph = item.icon && <Icon name={item.icon} />
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={item.value === value}
            className={cn(styles.toggle, styles.outline, SIZES[size])}
            onClick={() => onValueChange(item.value)}
          >
            {item.iconPosition !== 'inline-end' && glyph}
            {item.label}
            {item.iconPosition === 'inline-end' && glyph}
          </button>
        )
      })}
    </div>
  )
}
