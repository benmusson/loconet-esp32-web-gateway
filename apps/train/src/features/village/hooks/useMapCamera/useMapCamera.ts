/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { type RefObject, useEffect } from 'react'

import cameraKeyframes, {
  type CameraPose,
  FITTED,
  poseTransform,
} from '../../utils/cameraKeyframes'
import type { CameraRig } from '../../utils/cameraRig'
import type { TrackGeometry } from '../../utils/trackPoint'
import watchTrainPath from '../../utils/watchTrainPath'

export interface MapCameraInput {
  element: RefObject<HTMLElement | null>
  rig: CameraRig | null
  follow: boolean
  config: TrainConfig
  geometry: TrackGeometry
  reduced: boolean
  active: boolean
}

const RETURN_MS = 900

function currentPose(element: HTMLElement): CameraPose {
  const matrix = /matrix\(([^)]+)\)/.exec(getComputedStyle(element).transform)
  if (!matrix) return FITTED
  const [zoom, , , , x, y] = matrix[1].split(',').map(Number)
  return { x, y, zoom }
}

const fitted = ({ x, y, zoom }: CameraPose) =>
  Math.abs(x) < 0.5 && Math.abs(y) < 0.5 && Math.abs(zoom - 1) < 0.001

function settle(element: HTMLElement): Animation | null {
  const from = currentPose(element)
  element.style.transform = poseTransform(FITTED)
  if (fitted(from)) return null
  return element.animate(
    [{ transform: poseTransform(from) }, { transform: poseTransform(FITTED) }],
    { duration: RETURN_MS, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
  )
}

/**
 * Move in close and ride along with the train while it runs, when the fitted map is too small
 * to follow by eye (as on an upright phone), and ease back to the whole layout when it stops.
 * Only the camera layer's transform moves, run by the compositor and planned afresh when news of
 * the train arrives. With less motion, or while the map is off screen, the view stays fitted.
 * @param input The camera layer, how it may move, whether to follow the train, the
 * configuration and track, whether to leave out motion, and whether the map is on screen.
 */
export default function useMapCamera({
  element,
  rig,
  follow,
  config,
  geometry,
  reduced,
  active,
}: MapCameraInput): void {
  useEffect(() => {
    const camera = element.current
    if (!camera || !active) return
    let running: Animation | null = null
    const release = () => {
      if (running?.playState === 'running') running.commitStyles()
      running?.cancel()
    }
    if (reduced || !rig || !follow) {
      running = reduced ? null : settle(camera)
      if (reduced) camera.style.transform = poseTransform(FITTED)
      return release
    }
    const stop = watchTrainPath({
      config,
      geometry,
      reduced,
      onPath: (path) => {
        const from = currentPose(camera)
        release()
        if (!path) {
          running = settle(camera)
          return
        }
        const { frames, duration } = cameraKeyframes(path, rig, from, geometry)
        camera.style.transform = String(frames[frames.length - 1].transform)
        running = camera.animate(frames, { duration, fill: 'forwards' })
      },
    })
    return () => {
      stop()
      release()
    }
  }, [element, rig, follow, config, geometry, reduced, active])
}
