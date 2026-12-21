/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CameraPose } from '../cameraKeyframes'
import type { CameraRig } from '../cameraRig'
import type { MapBox } from '../mapBox'

export interface LabelNudge {
  x: number
  shown: boolean
}

const EDGE_PX = 8

/**
 * How a name keeps whole on screen while the camera is close in: slid sideways, in drawing
 * units, just enough to bring it inside the edge while its middle is on screen, and hidden once
 * its middle has left.
 * @param box The name's box, in drawing units.
 * @param pose Where the camera is.
 * @param rig How the camera moves, with the screen's width.
 */
export default function labelNudge(
  box: MapBox,
  pose: CameraPose,
  rig: CameraRig
): LabelNudge {
  const perUnit = rig.scale * pose.zoom
  const screen = (x: number) => (x - rig.view.x) * perUnit + pose.x
  const middle = screen(box.x)
  if (middle < 0 || middle > rig.screenWidth) return { x: 0, shown: false }
  const left = screen(box.x - box.halfWidth)
  const right = screen(box.x + box.halfWidth)
  const room = rig.screenWidth - EDGE_PX
  if (left < EDGE_PX) return { x: (EDGE_PX - left) / perUnit, shown: true }
  if (right > room) return { x: (room - right) / perUnit, shown: true }
  return { x: 0, shown: true }
}
