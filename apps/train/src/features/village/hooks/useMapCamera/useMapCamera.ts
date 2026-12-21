/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { type RefObject, useEffect } from 'react'
import type { LabelPart } from '../../components/MapLabels'
import cameraKeyframes, {
  type CameraPose,
  FITTED,
  poseTransform,
} from '../../utils/cameraKeyframes'
import type { CameraRig } from '../../utils/cameraRig'
import labelNudge from '../../utils/labelNudge'
import type { TrackGeometry } from '../../utils/trackPoint'
import watchTrainPath from '../../utils/watchTrainPath'

export interface MapCameraInput {
  element: RefObject<HTMLElement | null>
  labels: RefObject<LabelPart[]>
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

function settleLabels(labels: LabelPart[]): Animation[] {
  return labels.flatMap(({ element }) => {
    if (!element) return []
    const from = getComputedStyle(element).transform
    if (from === 'none') return []
    return [
      element.animate([{ transform: from }, { transform: 'none' }], {
        duration: RETURN_MS,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
      }),
    ]
  })
}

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
 * Names near the screen's edges slide in to stay whole and hide once they have mostly left.
 * Only transforms and opacity move, run by the compositor and planned afresh when news of
 * the train arrives. With less motion, or while the map is off screen, the view stays fitted.
 * @param input The camera layer, the names, how it may move, whether to follow the train, the
 * configuration and track, whether to leave out motion, and whether the map is on screen.
 */
export default function useMapCamera({
  element,
  labels,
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
    let running: Animation[] = []
    const release = () => {
      for (const animation of running) {
        if (animation.playState === 'running') animation.commitStyles()
        animation.cancel()
      }
      running = []
    }
    const fit = () => {
      if (reduced) {
        camera.style.transform = poseTransform(FITTED)
        return []
      }
      const back = settle(camera)
      return [...(back ? [back] : []), ...settleLabels(labels.current)]
    }
    if (reduced || !rig || !follow) {
      running = fit()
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
          running = fit()
          return
        }
        const plan = cameraKeyframes(path, rig, from, geometry)
        const timing = { duration: plan.duration, fill: 'forwards' as const }
        camera.style.transform = String(
          plan.frames[plan.frames.length - 1].transform
        )
        running = [
          camera.animate(plan.frames, timing),
          ...labels.current.flatMap(({ element, box }) => {
            if (!element) return []
            const frames = plan.poses.map(({ offset, pose }) => {
              const nudge = labelNudge(box, pose, rig)
              return {
                offset,
                transform: `translateX(${nudge.x.toFixed(1)}px)`,
                opacity: nudge.shown ? 1 : 0,
              }
            })
            return [element.animate(frames, timing)]
          }),
        ]
      },
    })
    return () => {
      stop()
      release()
    }
  }, [element, labels, rig, follow, config, geometry, reduced, active])
}
