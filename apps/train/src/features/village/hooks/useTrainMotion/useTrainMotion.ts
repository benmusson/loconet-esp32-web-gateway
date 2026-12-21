/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { type RefObject, useEffect } from 'react'

import carKeyframes, { type CarPlacement } from '../../utils/carKeyframes'
import type { TrackGeometry } from '../../utils/trackPoint'
import type { PathPoint } from '../../utils/trainPath'
import watchTrainPath from '../../utils/watchTrainPath'

export interface MovingPart extends CarPlacement {
  element: HTMLElement | null
}

export interface TrainMotion {
  parts: RefObject<MovingPart[]>
  config: TrainConfig
  geometry: TrackGeometry
  reduced: boolean
  active: boolean
}

function move(
  parts: MovingPart[],
  path: PathPoint[],
  geometry: TrackGeometry
): Animation[] {
  const duration = path[path.length - 1].ms
  return parts.flatMap(({ element, ...placement }) => {
    if (!element) return []
    const frames = carKeyframes(path, placement, geometry)
    element.style.transform = String(frames[frames.length - 1].transform)
    if (duration === 0) return []
    return [element.animate(frames, { duration, fill: 'forwards' })]
  })
}

/**
 * Move the train's cars along the track with animations the compositor runs on its own, planned
 * afresh only when news of the train arrives: each plan runs from where the train is drawn to
 * where it should come to rest, following its estimated position. Nothing runs while the train
 * stands still, while it has stalled or lost power, or while the map is not `active`. With less
 * motion the train is placed in the middle of its zone.
 * @param motion The train's moving parts, the configuration and track, whether to leave out
 * motion, and whether the map is on screen. Parts are hidden while the train is lost.
 */
export default function useTrainMotion({
  parts,
  config,
  geometry,
  reduced,
  active,
}: TrainMotion): void {
  useEffect(() => {
    if (!active) return
    let running: Animation[] = []
    const stop = watchTrainPath({
      config,
      geometry,
      reduced,
      onPath: (path) => {
        for (const animation of running) animation.cancel()
        running = path ? move(parts.current, path, geometry) : []
        for (const { element } of parts.current) {
          if (element) element.style.visibility = path ? 'visible' : 'hidden'
        }
      },
    })
    return () => {
      stop()
      for (const animation of running) animation.cancel()
    }
  }, [parts, config, geometry, reduced, active])
}
