/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createElement } from 'react'

import { type IconName, icons, type Shape } from './icons'

export interface IconProps {
  name: IconName
  size?: number
  className?: string
}

/**
 * An inline SVG icon, so nothing is fetched at runtime. Geometry from Lucide (ISC licence).
 */
export default function Icon({ name, size = 16, className }: IconProps) {
  const shapes: Shape[] = icons[name]
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {shapes.map(([tag, attributes]) =>
        createElement(tag, { key: JSON.stringify(attributes), ...attributes })
      )}
    </svg>
  )
}
