/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DURATION, easing } from '@loconet-web-gateway/ui'

import { type CameraPose, poseTransform } from '../cameraKeyframes'
import cameraPose from '../cameraPose'

const samePose = (a: CameraPose, b: CameraPose) =>
  Math.abs(a.x - b.x) < 0.5 &&
  Math.abs(a.y - b.y) < 0.5 &&
  Math.abs(a.zoom - b.zoom) < 0.001

/**
 * Ease the camera layer from where it is now to a pose over most of a second, or put it there at once with less
 * motion.
 * @param element The camera layer.
 * @param to Where it goes.
 * @param reduced Whether to leave out the motion.
 * @returns The animation, or null when nothing moves.
 */
export default function moveCamera(
  element: HTMLElement,
  to: CameraPose,
  reduced = false
): Animation | null {
  const from = cameraPose(element)
  element.style.transform = poseTransform(to)
  if (reduced || samePose(from, to)) return null
  return element.animate(
    [{ transform: poseTransform(from) }, { transform: poseTransform(to) }],
    { duration: DURATION.camera, easing: easing('page') }
  )
}
