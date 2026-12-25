/* SPDX-License-Identifier: GPL-3.0-or-later */
import { HORIZON, PLAN_HEIGHT, PLAN_WIDTH } from '../villagePlan'

/** Where the editor's camera is: the drawing's offset in pixels and its pixels per drawing unit. */
export interface EditorCamera {
  x: number
  y: number
  scale: number
}

export interface Size {
  width: number
  height: number
}

/** The closest the editor's camera goes, in pixels per drawing unit. */
export const MOST_SCALE = 5

/** How many times the plan's size the furthest view takes in, across and down. */
export const FARTHEST_VIEW = 3

const GROUND = PLAN_HEIGHT - HORIZON
const START_SHARE = 0.85
const FIT_SHARE = 0.94
const KEEP_IN_VIEW = 0.25

const leastScale = (size: Size) =>
  Math.min(size.width / PLAN_WIDTH, size.height / PLAN_HEIGHT) / FARTHEST_VIEW

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

function clampAxis(offset: number, screen: number, world: number): number {
  const keep = Math.min(world, screen) * KEEP_IN_VIEW
  return clamp(offset, keep - world, screen - keep)
}

/**
 * The camera kept in bounds: from a view of the plan FARTHEST_VIEW times over to MOST_SCALE, and never panned so far
 * that less than a quarter of the plan stays in view.
 * @param camera Where it would go.
 * @param size The editor's size in pixels.
 */
export function clampCamera(camera: EditorCamera, size: Size): EditorCamera {
  const scale = clamp(camera.scale, leastScale(size), MOST_SCALE)
  return {
    scale,
    x: clampAxis(camera.x, size.width, PLAN_WIDTH * scale),
    y: clampAxis(camera.y, size.height, PLAN_HEIGHT * scale),
  }
}

/**
 * Where the editor opens: close enough that the snow fills most of the height, with a spot in the middle of the part
 * the bars leave clear.
 * @param size The editor's size in pixels.
 * @param at The spot to look at, in drawing units.
 * @param covered How much of the top and bottom the bars cover, in pixels.
 * @param share How much of the height the snow fills.
 */
export function startCamera(
  size: Size,
  at = { x: PLAN_WIDTH / 2, y: HORIZON + GROUND / 2 },
  covered = { top: 0, bottom: 0 },
  share = START_SHARE
): EditorCamera {
  const scale = (size.height * share) / GROUND
  const middle = (covered.top + size.height - covered.bottom) / 2
  return clampCamera(
    {
      scale,
      x: size.width / 2 - at.x * scale,
      y: middle - at.y * scale,
    },
    size
  )
}

/**
 * The view with the whole plan in the middle of the part of the screen the bars leave clear, as large as it fits.
 * @param size The editor's size in pixels.
 * @param covered How much of the top and bottom the bars cover, in pixels.
 */
export function fitCamera(
  size: Size,
  covered = { top: 0, bottom: 0 }
): EditorCamera {
  const clear = size.height - covered.top - covered.bottom
  const scale =
    Math.min(size.width / PLAN_WIDTH, clear / PLAN_HEIGHT) * FIT_SHARE
  return clampCamera(
    {
      scale,
      x: (size.width - PLAN_WIDTH * scale) / 2,
      y: covered.top + (clear - PLAN_HEIGHT * scale) / 2,
    },
    size
  )
}

/**
 * The camera zoomed in or out by a factor round a spot on the screen, kept in bounds.
 * @param camera Where the camera is.
 * @param spot The spot that stays still, in pixels.
 * @param factor How much closer; below 1 moves away.
 * @param size The editor's size in pixels.
 */
export function zoomBy(
  camera: EditorCamera,
  spot: { x: number; y: number },
  factor: number,
  size: Size
): EditorCamera {
  return clampCamera(
    zoomAround(toWorld(camera, spot), spot, camera.scale * factor),
    size
  )
}

/**
 * The drawing's point under a spot on the screen.
 * @param camera Where the camera is.
 * @param point The spot, in pixels from the editor's corner.
 */
export function toWorld(
  camera: EditorCamera,
  point: { x: number; y: number }
): { x: number; y: number } {
  return {
    x: (point.x - camera.x) / camera.scale,
    y: (point.y - camera.y) / camera.scale,
  }
}

/**
 * The camera zoomed to a new scale while a drawing point stays under the same spot on the screen, as two fingers
 * pinch round it.
 * @param world The drawing point.
 * @param screen The spot it stays under, in pixels.
 * @param scale The new scale.
 */
export function zoomAround(
  world: { x: number; y: number },
  screen: { x: number; y: number },
  scale: number
): EditorCamera {
  return { scale, x: screen.x - world.x * scale, y: screen.y - world.y * scale }
}

/** A pinch under way: the camera when it began and the drawing's point between the fingers then. */
export interface Pinch {
  camera: EditorCamera
  world: { x: number; y: number }
}

/**
 * Where a pinch takes the camera: zoomed by how far the fingers spread, round the point that was between them,
 * kept in bounds.
 * @param pinch The pinch.
 * @param origin The spot between the fingers now, in pixels.
 * @param ratio How far apart the fingers are now, compared with when the pinch began.
 * @param size The editor's size in pixels.
 */
export function pinchCamera(
  pinch: Pinch,
  origin: { x: number; y: number },
  ratio: number,
  size: Size
): EditorCamera {
  return clampCamera(
    zoomAround(pinch.world, origin, pinch.camera.scale * ratio),
    size
  )
}
