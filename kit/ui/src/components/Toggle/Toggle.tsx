/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ButtonHTMLAttributes } from 'react'

import classNames from '../../utils/classNames'
import './toggle.css'

export type ToggleSize = 'sm' | 'md' | 'lg'

export interface ToggleProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed: boolean
  size?: ToggleSize
  onPressedChange: (pressed: boolean) => void
}

/**
 * A button that stays pressed until pressed again.
 */
export default function Toggle({
  pressed,
  size = 'md',
  className,
  onPressedChange,
  ...rest
}: ToggleProps) {
  return (
    <button
      type="button"
      className={classNames('ui-toggle', className)}
      data-size={size}
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      {...rest}
    />
  )
}
