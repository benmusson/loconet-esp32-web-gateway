/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { AnchorHTMLAttributes } from 'react'

import buttonLook, { type ButtonLookProps } from '../../utils/buttonLook'
import classNames from '../../utils/classNames'
import ButtonContent from '../ButtonContent'
import '../Button/button.css'

export interface LinkButtonProps
  extends ButtonLookProps,
    AnchorHTMLAttributes<HTMLAnchorElement> {}

/**
 * A link that looks like a button, for downloads and navigation.
 */
export default function LinkButton({
  variant,
  size,
  icon,
  iconEnd,
  block,
  className,
  children,
  ...rest
}: LinkButtonProps) {
  const look = { variant, size, icon, iconEnd, block, children }
  return (
    <a
      className={classNames('ui-button', className)}
      {...buttonLook(look)}
      {...rest}
    >
      <ButtonContent {...look} />
    </a>
  )
}
