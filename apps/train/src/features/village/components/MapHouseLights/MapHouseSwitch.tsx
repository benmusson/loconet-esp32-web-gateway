/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { useButton } from 'react-aria'

import type { MapLitHouse } from './MapHouseLights'

export interface MapHouseSwitchProps {
  house: MapLitHouse
  onSwitch: (building: number, on: boolean) => void
}

/** A switch for a building's real lights that screen readers offer; it takes no room on the map. */
export default function MapHouseSwitch({
  house,
  onSwitch,
}: MapHouseSwitchProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const { building, lit, name } = house
  const { buttonProps } = useButton(
    {
      'aria-label': `${name} lights`,
      'aria-pressed': lit,
      onPress: () => onSwitch(building, !lit),
    },
    ref
  )
  return <button {...buttonProps} ref={ref} className="visually-hidden" />
}
