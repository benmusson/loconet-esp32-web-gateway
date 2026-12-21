/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ButtonHTMLAttributes, useRef } from 'react'
import { mergeProps, useButton } from 'react-aria'

import buttonLook, { type ButtonLookProps } from '../../utils/buttonLook'
import classNames from '../../utils/classNames'
import letPressPropagate from '../../utils/letPressPropagate'
import ButtonContent from '../ButtonContent'
import './button.css'

export interface ButtonProps
  extends ButtonLookProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'type'> {
  type?: 'button' | 'submit'
  onClick?: () => void
}

/**
 * A button in one of the looks from `buttonLook`. It shows as pressed from the moment a finger
 * touches it, and lets go of the press when the page scrolls under the finger.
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
  disabled,
  onClick,
  ...rest
}: ButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const { buttonProps, isPressed } = useButton(
    {
      type,
      isDisabled: disabled,
      onPress: onClick && (() => onClick()),
      onPressStart: letPressPropagate,
    },
    ref
  )
  const look = { variant, size, icon, iconEnd, block, children }
  return (
    <button
      ref={ref}
      className={classNames('ui-button', className)}
      data-pressed={isPressed || undefined}
      {...buttonLook(look)}
      {...mergeProps(rest, buttonProps)}
    >
      <ButtonContent {...look} />
    </button>
  )
}
