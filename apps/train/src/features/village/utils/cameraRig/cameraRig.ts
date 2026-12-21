/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Insets, Rect } from '../mapCamera'

export interface CameraRig {
  screenWidth: number
  scale: number
  view: { x: number; y: number }
  zoom: number
  centerX: number
  lowestX: number
  highestX: number
  y: number
}

const LEGIBLE_SCALE = 0.8
const LEAST_ZOOM = 1.3
const MOST_SCALE = 0.95

/**
 * How to move in close on the train when the fitted map is small, as on an upright phone: how
 * far to zoom so the loop's depth fills the space between the panels (no further than reads
 * well), where the middle of that space is, how far the view may pan before the ends of the
 * layout leave the screen, and where it sits up and down.
 * @param box The size of the element the drawing fills, in pixels.
 * @param insets How much of each edge is covered by panels, in pixels.
 * @param focus The part of the drawing to keep in view, in drawing units.
 * @param view The part of the drawing the fitted view shows.
 * @returns The rig, or null when the fitted map is already large enough to read and follow by
 * eye.
 */
export default function cameraRig(
  box: { width: number; height: number },
  insets: Insets,
  focus: Rect,
  view: Rect
): CameraRig | null {
  const scale = box.width / view.width
  if (scale >= LEGIBLE_SCALE) return null
  const clearWidth = box.width - insets.left - insets.right
  const clearHeight = box.height - insets.top - insets.bottom
  const zoom = Math.min(
    clearHeight / (focus.height * scale),
    MOST_SCALE / scale
  )
  if (zoom < LEAST_ZOOM) return null
  const screen = (x: number) => (x - view.x) * scale * zoom
  const middleY = (focus.y + focus.height / 2 - view.y) * scale * zoom
  return {
    screenWidth: box.width,
    scale,
    view: { x: view.x, y: view.y },
    zoom,
    centerX: insets.left + clearWidth / 2,
    lowestX: box.width - insets.right - screen(focus.x + focus.width),
    highestX: insets.left - screen(focus.x),
    y: insets.top + clearHeight / 2 - middleY,
  }
}
