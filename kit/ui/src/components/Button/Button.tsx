/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ButtonHTMLAttributes } from 'react'

import buttonLook, { type ButtonLookProps } from '../../utils/buttonLook'
import classNames from '../../utils/classNames'
import ButtonContent from '../ButtonContent'
import './button.css'

export interface ButtonProps
  extends ButtonLookProps,
    ButtonHTMLAttributes<HTMLButtonElement> {}

/**
 * A button. Give an icon-only button an `aria-label`.
 */
export default function Button({
  variant,
  size,
  icon,
  iconEnd,
  block,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const look = { variant, size, icon, iconEnd, block, children }
  return (
    <button
      type={type}
      className={classNames('ui-button', className)}
      {...buttonLook(look)}
      {...rest}
    >
      <ButtonContent {...look} />
    </button>
  )
}
