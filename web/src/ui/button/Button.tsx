import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../core/utils'
import { Icon, type IconName } from '../icons'
import styles from './styles.module.css'

const SIZES = {
  default: undefined,
  xs: styles.xs,
  sm: styles.sm,
  lg: styles.lg,
  icon: styles.icon,
  'icon-sm': styles.iconSm,
  'icon-lg': styles.iconLg,
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'danger' | 'link'
  size?: keyof typeof SIZES
  icon?: IconName
  iconPosition?: 'inline-start' | 'inline-end'
  block?: boolean
  children?: ReactNode
}

export function Button({
  variant = 'default',
  size = 'default',
  icon,
  iconPosition = 'inline-start',
  block,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const iconOnly = size.startsWith('icon')
  const glyph = icon && <Icon name={icon} size={size === 'xs' ? 12 : size === 'lg' || size === 'icon-lg' ? 18 : 16} />
  return (
    <button
      type={type}
      className={cn(styles.button, styles[variant], SIZES[size], block && styles.block, className)}
      data-icon={glyph && !iconOnly ? iconPosition : undefined}
      {...rest}
    >
      {iconPosition === 'inline-start' && glyph}
      {children}
      {iconPosition === 'inline-end' && glyph}
    </button>
  )
}
