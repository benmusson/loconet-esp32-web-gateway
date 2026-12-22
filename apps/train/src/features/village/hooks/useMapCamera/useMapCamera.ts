/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { DURATION, easing } from '@loconet-web-gateway/ui'
import { type RefObject, useEffect } from 'react'
import type { LabelPart } from '../../components/MapLabels'
import cameraKeyframes, {
  FITTED,
  poseTransform,
} from '../../utils/cameraKeyframes'
import cameraPose from '../../utils/cameraPose'
import type { CameraRig } from '../../utils/cameraRig'
import labelNudge from '../../utils/labelNudge'
import moveCamera from '../../utils/moveCamera'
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

function settleLabels(labels: LabelPart[]): Animation[] {
  return labels.flatMap(({ element }) => {
    if (!element) return []
    const from = getComputedStyle(element).transform
    if (from === 'none') return []
    return [
      element.animate([{ transform: from }, { transform: 'none' }], {
        duration: DURATION.camera,
        easing: easing('page'),
      }),
    ]
  })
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
      const back = moveCamera(camera, FITTED)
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
        const from = cameraPose(camera)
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
