/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageStyle } from '@loconet-web-gateway/api'

import { VILLAGE_STYLES } from '../../utils/villageStyles'
import MapHouse from '../MapHouse'
import './styleThumb.css'

const MARGIN = 3

/** A small picture of one style of building, as the map draws it. */
export default function StyleThumb({
  style,
  mirror = false,
}: {
  style: VillageStyle
  mirror?: boolean
}) {
  const { width, height } = VILLAGE_STYLES[style]
  const side = Math.max(width, height) + MARGIN * 2
  return (
    <span className="village-map style-thumb" aria-hidden>
      <svg
        aria-hidden
        viewBox={`${-side / 2} ${-side + MARGIN} ${side} ${side}`}
      >
        <g transform={mirror ? 'scale(-1 1)' : undefined}>
          <MapHouse kind={style} tint={0} />
        </g>
      </svg>
    </span>
  )
}
