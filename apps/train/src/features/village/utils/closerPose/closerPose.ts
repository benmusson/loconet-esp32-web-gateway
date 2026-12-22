/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CameraPose } from '../cameraKeyframes'

export interface CloserView {
  point: { x: number; y: number }
  spacing: number
  reach: number
  center: { x: number; y: number }
  most: number
}

const LEAST_STEP = 1.6

/**
 * Where to move the camera so buildings too close to tell apart spread out: zoomed in far enough that neighbours stand
 * twice the reach apart (at least a clear step closer, no further than allowed) with the touched spot in the middle of
 * the clear space.
 * @param from Where the camera is now.
 * @param view The touched spot and the smallest gap between the buildings in reach, in pixels; the reach; the middle of
 * the space between the panels; and the most the camera may zoom.
 */
export default function closerPose(
  from: CameraPose,
  { point, spacing, reach, center, most }: CloserView
): CameraPose {
  const step = Math.max(LEAST_STEP, (reach * 2) / Math.max(1, spacing))
  const zoom = Math.min(most, from.zoom * step)
  const fitted = {
    x: (point.x - from.x) / from.zoom,
    y: (point.y - from.y) / from.zoom,
  }
  return { x: center.x - zoom * fitted.x, y: center.y - zoom * fitted.y, zoom }
}
