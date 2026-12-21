/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ButtonLookProps, ButtonSize } from '../../utils/buttonLook'
import Icon from '../Icon'

const iconSizes: Record<ButtonSize, number> = { xs: 12, sm: 16, md: 16, lg: 18 }

/**
 * A button's icons around its label, sized to the button.
 */
export default function ButtonContent({
  size = 'md',
  icon,
  iconEnd,
  children,
}: ButtonLookProps) {
  return (
    <>
      {icon && <Icon name={icon} size={iconSizes[size]} />}
      {children}
      {iconEnd && <Icon name={iconEnd} size={iconSizes[size]} />}
    </>
  )
}
