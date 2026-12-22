/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

import {
  HORIZON,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../village/utils/villagePlan'
import { GROUND_MARGIN } from '../keepOnGround'
import trackPath from '../trackPath'

const LOW = { x: GROUND_MARGIN, y: HORIZON + GROUND_MARGIN }
const HIGH = { x: PLAN_WIDTH - GROUND_MARGIN, y: PLAN_HEIGHT - GROUND_MARGIN }

function shift(low: number, high: number, least: number, most: number) {
  if (high - low > most - least) return null
  if (low < least) return least - low
  if (high > most) return most - high
  return 0
}

/**
 * A loop of pieces moved as little as it takes to stand on the ground of the plan, clear of the sky and the edges by
 * the same margin as any track. Null when it is too big to fit.
 * @param track The loop.
 */
export default function piecesOnGround(
  track: VillageTrack
): VillageTrack | null {
  const { points } = trackPath(track)
  const xs = points.map(({ x }) => x)
  const ys = points.map(({ y }) => y)
  const dx = shift(Math.min(...xs), Math.max(...xs), LOW.x, HIGH.x)
  const dy = shift(Math.min(...ys), Math.max(...ys), LOW.y, HIGH.y)
  if (dx === null || dy === null) return null
  const moveX = Math.ceil(Math.abs(dx)) * Math.sign(dx)
  const moveY = Math.ceil(Math.abs(dy)) * Math.sign(dy)
  return {
    ...track,
    start: {
      ...track.start,
      x: track.start.x + moveX,
      y: track.start.y + moveY,
    },
  }
}
