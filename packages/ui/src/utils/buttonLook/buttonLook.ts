/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import type { IconName } from '../../components/Icon'

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

export interface ButtonLookProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName
  iconEnd?: IconName
  block?: boolean
  children?: ReactNode
}

/**
 * The data attributes that style an element as a button.
 * @param look The button's variant, size, icons, width and content.
 */
export default function buttonLook({
  variant = 'outline',
  size = 'md',
  icon,
  children,
  block,
}: ButtonLookProps) {
  return {
    'data-variant': variant,
    'data-size': size,
    'data-icon-only': (icon && children === undefined) || undefined,
    'data-block': block || undefined,
  }
}
