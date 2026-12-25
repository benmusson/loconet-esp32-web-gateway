/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageSceneryKind } from '@loconet-web-gateway/api'

import { SPRITE_SIZE } from '../../utils/sceneryPlan'
import MapSprite from '../MapSprite'
import '../StyleThumb/styleThumb.css'

const MARGIN = 3

/** A small picture of one kind of scenery, as the map draws it. */
export default function SceneryThumb({ kind }: { kind: VillageSceneryKind }) {
  const { width, height } = SPRITE_SIZE[kind]
  const side = Math.max(width, height) + MARGIN * 2
  return (
    <span className="village-map style-thumb" aria-hidden>
      <svg
        aria-hidden
        viewBox={`${-side / 2} ${-side + MARGIN} ${side} ${side}`}
      >
        <MapSprite kind={kind} x={0} y={0} scale={1} tint={0} />
      </svg>
    </span>
  )
}
