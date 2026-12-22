/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type CameraPose, FITTED } from '../cameraKeyframes'

/**
 * Where the camera layer is right now, mid-move too, read from its computed transform.
 * @param element The camera layer.
 */
export default function cameraPose(element: HTMLElement): CameraPose {
  const matrix = /matrix\(([^)]+)\)/.exec(getComputedStyle(element).transform)
  if (!matrix) return FITTED
  const [zoom, , , , x, y] = matrix[1].split(',').map(Number)
  return { x, y, zoom }
}
