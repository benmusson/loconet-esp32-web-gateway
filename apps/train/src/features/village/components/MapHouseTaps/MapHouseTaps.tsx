/* SPDX-License-Identifier: GPL-3.0-or-later */
import { usePress } from 'react-aria'

import './mapHouseTaps.css'

export interface MapHouseTapsProps {
  onTap: (point: { x: number; y: number }) => void
}

/**
 * A press surface over the whole map that hands each tap's spot on to whatever picks the building it meant.
 */
export default function MapHouseTaps({ onTap }: MapHouseTapsProps) {
  const { pressProps } = usePress({
    onPress: (event) => {
      if (event.pointerType !== 'keyboard') onTap({ x: event.x, y: event.y })
    },
  })
  return <div {...pressProps} className="map-house-taps" aria-hidden />
}
