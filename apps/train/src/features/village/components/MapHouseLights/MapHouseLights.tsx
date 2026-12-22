/* SPDX-License-Identifier: GPL-3.0-or-later */
import { seconds } from '@loconet-web-gateway/ui'
import { m } from 'motion/react'

import type { MapBox } from '../../utils/mapBox'
import MapHouseSwitch from './MapHouseSwitch'
import './mapHouseLights.css'

/** A building on the map that shows a real house's lights. */
export interface MapLitHouse {
  building: number
  name: string
  lit: boolean
  box: MapBox
}

export interface MapHouseLightsProps {
  houses: MapLitHouse[]
  switchable: boolean
  reduced: boolean
  onSwitch: (building: number, on: boolean) => void
}

const GLOW_WIDTH = 2.6
const GLOW_HEIGHT = 1.5

/**
 * The warm glow round each building whose real lights are on, fading up and away as they switch, and while the
 * village is lit, a switch for each that screen readers offer. Taps on the map itself go through the map's press
 * surface.
 */
export default function MapHouseLights({
  houses,
  switchable,
  reduced,
  onSwitch,
}: MapHouseLightsProps) {
  return houses.map((house) => {
    const { box, lit, building } = house
    const width = box.halfWidth * 2 * GLOW_WIDTH
    const height = box.halfHeight * 2 * GLOW_HEIGHT
    return (
      <div key={building}>
        <m.div
          className="map-house-glow"
          style={{
            left: box.x - width / 2,
            top: box.y - height / 2,
            width,
            height,
          }}
          initial={false}
          animate={{ opacity: lit ? 1 : 0, scale: lit ? 1 : 0.6 }}
          transition={{
            duration: reduced ? 0 : seconds('glow'),
            ease: 'easeOut',
          }}
        />
        {switchable && <MapHouseSwitch house={house} onSwitch={onSwitch} />}
      </div>
    )
  })
}
