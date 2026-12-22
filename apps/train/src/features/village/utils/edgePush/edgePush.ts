/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The part of the editor a finger can see, inside the bars, in pixels. */
export interface ClearArea {
  width: number
  height: number
  top: number
  bottom: number
}

const EDGE = 56
const MOST_STEP = 12

const push = (inside: number) =>
  inside < EDGE ? ((EDGE - Math.max(0, inside)) / EDGE) * MOST_STEP : 0

/**
 * How far to pan the editor this frame while a finger carries a building near an edge of the clear area: faster the
 * closer it is, nothing away from the edges. Panning moves the drawing towards the finger, so a building carried to
 * the top edge reveals what is above.
 * @param point Where the finger is, in pixels from the editor's corner.
 * @param area The part a finger can see.
 */
export default function edgePush(
  point: { x: number; y: number },
  area: ClearArea
): { x: number; y: number } {
  return {
    x: push(point.x) - push(area.width - point.x),
    y: push(point.y - area.top) - push(area.height - area.bottom - point.y),
  }
}
