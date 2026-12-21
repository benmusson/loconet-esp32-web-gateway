/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

/**
 * The part of the map drawing to show in a box that fills the screen, so the part that matters
 * (the track, its buildings and their names) fits whole in the space left between what floats
 * over the map, centred across it and as high or low as asked, while the rest of the drawing
 * fills the screen around it.
 * @param box The size of the element the drawing fills, in pixels.
 * @param insets How much of each edge is covered by panels, in pixels.
 * @param focus The part of the drawing to keep in view, in drawing units.
 * @param align Where the focus sits up and down the clear space when it is shorter, from 0 (at
 * the top) to 1 (at the bottom).
 * @returns The viewBox for the drawing, the same shape as the box.
 */
export default function mapCamera(
  box: { width: number; height: number },
  insets: Insets,
  focus: Rect,
  align = 0.5
): Rect {
  const clearWidth = Math.max(1, box.width - insets.left - insets.right)
  const clearHeight = Math.max(1, box.height - insets.top - insets.bottom)
  const scale = Math.min(clearWidth / focus.width, clearHeight / focus.height)
  const middleX = insets.left + clearWidth / 2
  const spare = clearHeight - focus.height * scale
  const top = insets.top + spare * align
  return {
    x: focus.x + focus.width / 2 - middleX / scale,
    y: focus.y - top / scale,
    width: box.width / scale,
    height: box.height / scale,
  }
}
