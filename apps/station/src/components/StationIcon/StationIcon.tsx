/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, type IconName } from '@loconet-web-gateway/ui'
import { createElement } from 'react'

import { type Shape, type StationIconName, stationIcons } from './icons'

export type AnyIconName = IconName | StationIconName

export interface StationIconProps {
  name: AnyIconName
  size?: number
  className?: string
}

function isStationIcon(name: AnyIconName): name is StationIconName {
  return name in stationIcons
}

/**
 * An inline SVG icon from the UI kit, or one of the extra icons the station needs. Geometry from
 * Lucide (ISC licence).
 */
export default function StationIcon({
  name,
  size = 16,
  className,
}: StationIconProps) {
  if (!isStationIcon(name)) {
    return <Icon name={name} size={size} className={className} />
  }
  const shapes: Shape[] = stationIcons[name]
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
