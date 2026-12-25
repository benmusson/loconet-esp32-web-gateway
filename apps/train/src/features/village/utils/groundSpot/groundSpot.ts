/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../../utils/geometry'
import { HORIZON, PLAN_HEIGHT, PLAN_WIDTH } from '../villagePlan'

const EDGE = 24

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

/**
 * The nearest spot on the snow to a spot, a little in from its edges, for something new to go down on.
 * @param spot Any spot on the map.
 */
export default function groundSpot({ x, y }: MapPoint): MapPoint {
  return {
    x: clamp(x, EDGE, PLAN_WIDTH - EDGE),
    y: clamp(y, HORIZON + EDGE, PLAN_HEIGHT - EDGE),
  }
}
