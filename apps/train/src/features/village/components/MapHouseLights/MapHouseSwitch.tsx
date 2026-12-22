/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { useButton } from 'react-aria'

import type { MapLitHouse } from './MapHouseLights'

export interface MapHouseSwitchProps {
  house: MapLitHouse
  onSwitch: (house: number, on: boolean) => void
}

const REACH = 5

/** A press target over a house on the map that switches its real lights, a little larger than the house. */
export default function MapHouseSwitch({
  house,
  onSwitch,
}: MapHouseSwitchProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const { box, lit, name, number } = house
  const { buttonProps, isPressed } = useButton(
    {
      'aria-label': `${name} lights`,
      'aria-pressed': lit,
      onPress: () => onSwitch(number, !lit),
    },
    ref
  )
  return (
    <button
      {...buttonProps}
      ref={ref}
      className="map-house-switch"
      data-pressed={isPressed || undefined}
      style={{
        left: box.x - box.halfWidth - REACH,
        top: box.y - box.halfHeight - REACH,
        width: (box.halfWidth + REACH) * 2,
        height: (box.halfHeight + REACH) * 2,
      }}
    />
  )
}
