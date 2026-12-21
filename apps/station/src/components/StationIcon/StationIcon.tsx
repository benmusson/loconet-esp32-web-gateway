/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, type IconName, LucideGlyph } from '@loconet-web-gateway/ui'

import { type StationIconName, stationIcons } from './icons'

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
 * An icon from the UI kit, or one of the extra Lucide icons the station needs.
 */
export default function StationIcon({
  name,
  size = 16,
  className,
}: StationIconProps) {
  if (!isStationIcon(name)) {
    return <Icon name={name} size={size} className={className} />
  }
  return (
    <LucideGlyph icon={stationIcons[name]} size={size} className={className} />
  )
}
