/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { HTMLAttributes } from 'react'

import classNames from '../../utils/classNames'
import './glassPanel.css'

export interface GlassPanelProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'header' | 'aside'
}

/**
 * A floating panel of frosted material over whatever is behind it, such as a map: rounded,
 * lightly raised, with a hairline edge.
 */
export default function GlassPanel({
  as: Element = 'div',
  className,
  ...rest
}: GlassPanelProps) {
  return <Element className={classNames('ui-glass', className)} {...rest} />
}
