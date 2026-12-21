/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CameraRig } from '../cameraRig'
import trackPoint, { type TrackGeometry, trackLength } from '../trackPoint'
import type { PathPoint } from '../trainPath'

export interface CameraPose {
  x: number
  y: number
  zoom: number
}

export const FITTED: CameraPose = { x: 0, y: 0, zoom: 1 }

const SETTLE_MS = 900
const TRAIN_MIDDLE = 45

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

const ease = (share: number) => 1 - (1 - share) ** 3

/**
 * A camera pose as a CSS transform, scaling from the top left corner.
 * @param pose Where the camera is.
 */
export function poseTransform({ x, y, zoom }: CameraPose): string {
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${zoom.toFixed(3)})`
}

/**
 * The pose that keeps the middle of the train in the middle of the clear space, without
 * panning past either end of the layout.
 * @param fraction Where the front of the train is, as a fraction of the loop.
 * @param rig How the camera moves.
 * @param geometry The track's shape.
 */
export function followPose(
  fraction: number,
  rig: CameraRig,
  geometry: TrackGeometry
): CameraPose {
  const middle = trackPoint(
    fraction - TRAIN_MIDDLE / trackLength(geometry),
    geometry
  )
  const screen = (middle.x - rig.view.x) * rig.scale * rig.zoom
  return {
    x: clamp(rig.centerX - screen, rig.lowestX, rig.highestX),
    y: rig.y,
    zoom: rig.zoom,
  }
}

export interface CameraPlan {
  frames: Keyframe[]
  poses: { offset: number; pose: CameraPose }[]
  duration: number
}

/**
 * Keyframes that carry the camera along with the train, setting off from where it is now and
 * settling onto the train over most of a second, the pose at each of them, and how long they run.
 * @param path Where the front of the train is over time.
 * @param rig How the camera moves.
 * @param from Where the camera is now.
 * @param geometry The track's shape.
 */
export default function cameraKeyframes(
  path: PathPoint[],
  rig: CameraRig,
  from: CameraPose,
  geometry: TrackGeometry
): CameraPlan {
  const last = path[path.length - 1].ms
  const duration = Math.max(last, SETTLE_MS)
  const times =
    last >= SETTLE_MS ? path.map(({ ms }) => ms) : [0, SETTLE_MS / 2, SETTLE_MS]
  const poses = times.map((ms) => {
    const step = path.findLast((point) => point.ms <= ms) ?? path[0]
    const target = followPose(step.fraction, rig, geometry)
    const share = ease(Math.min(1, ms / SETTLE_MS))
    return {
      offset: ms / duration,
      pose: {
        x: from.x + (target.x - from.x) * share,
        y: from.y + (target.y - from.y) * share,
        zoom: from.zoom + (target.zoom - from.zoom) * share,
      },
    }
  })
  const frames = poses.map(({ offset, pose }) => ({
    offset,
    transform: poseTransform(pose),
  }))
  return { frames, poses, duration }
}
