/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useGesture } from '@use-gesture/react'
import { type RefObject, useRef } from 'react'

import type { ClearArea } from '../../../village/utils/edgePush'
import {
  clampCamera,
  type EditorCamera,
  type Pinch,
  pinchCamera,
  toWorld,
} from '../../../village/utils/editorCamera'
import gestureTap from '../../../village/utils/gestureTap'
import type { MapPoint } from '../../../village/utils/villagePlan'

/** What a finger on the track tab can do: draw a new loop, tap the loop to pick a spot, or edit what is there. */
export type TrackGestureMode = 'edit' | 'draw' | 'pick'

export interface TrackGesturesInput<Hit> {
  target: RefObject<HTMLElement | null>
  enabled: boolean
  mode: TrackGestureMode
  area: ClearArea
  camera: EditorCamera
  hitAt: (point: MapPoint, reach: number) => Hit | null
  onCamera: (camera: EditorCamera) => void
  onTap: (point: MapPoint, hit: Hit | null) => void
  onMove: (hit: Hit, point: MapPoint, last: boolean) => void
  onStroke: (points: MapPoint[], last: boolean) => void
}

type Drag<Hit> =
  | { kind: 'pan'; camera: EditorCamera }
  | { kind: 'move'; hit: Hit }
  | { kind: 'stroke'; points: MapPoint[] }
  | { kind: 'done' }

const REACH_PX = 22

/**
 * The track tab's touch handling. In edit mode one finger on something the tab offers, such as a joint or a handle,
 * moves it, and on open snow pans; a tap picks what is under it. In draw mode one finger draws a line. In pick mode a
 * tap gives its spot and a drag pans. Two fingers pinch to zoom round the spot between them in every mode.
 * @param input The element that takes the touches, whether it listens, the mode, the part a finger can see, the
 * camera, how to find what is under a spot, and what to call as the camera moves, on a tap, as something moves and as
 * a line is drawn.
 */
export default function useTrackGestures<Hit>({
  target,
  enabled,
  mode,
  area,
  camera,
  hitAt,
  onCamera,
  onTap,
  onMove,
  onStroke,
}: TrackGesturesInput<Hit>): void {
  const view = useRef(camera)
  view.current = camera

  const local = ([x, y]: [number, number]) => {
    const rect = target.current?.getBoundingClientRect()
    return { x: x - (rect?.left ?? 0), y: y - (rect?.top ?? 0) }
  }
  const world = (point: MapPoint) => toWorld(view.current, point)
  const reach = () => REACH_PX / view.current.scale
  const moveCamera = (next: EditorCamera) => {
    view.current = next
    onCamera(next)
  }

  function start(point: MapPoint): Drag<Hit> {
    const spot = world(point)
    if (mode === 'draw') return { kind: 'stroke', points: [spot] }
    const hit = mode === 'edit' ? hitAt(spot, reach()) : null
    return hit === null
      ? { kind: 'pan', camera: view.current }
      : { kind: 'move', hit }
  }

  useGesture(
    {
      onDrag: ({
        first,
        last,
        xy,
        initial,
        movement: [dx, dy],
        tap,
        down,
        pinching,
        memo,
      }) => {
        if (tap) {
          const spot = world(local(xy))
          if (gestureTap({ tap, down })) {
            onTap(spot, mode === 'draw' ? null : hitAt(spot, reach()))
          }
          return { kind: 'done' }
        }
        const drag: Drag<Hit> =
          first || !memo ? start(local(initial)) : (memo as Drag<Hit>)
        if (pinching || drag.kind === 'done') return { kind: 'done' }
        if (drag.kind === 'pan') {
          const { x, y, scale } = drag.camera
          moveCamera(clampCamera({ x: x + dx, y: y + dy, scale }, area))
        } else if (drag.kind === 'move') {
          onMove(drag.hit, world(local(xy)), last)
        } else {
          drag.points.push(world(local(xy)))
          onStroke(drag.points, last)
        }
        return drag
      },
      onPinch: ({ origin, movement: [ratio], first, memo }) => {
        const pinch: Pinch =
          first || !memo
            ? { camera: view.current, world: world(local(origin)) }
            : (memo as Pinch)
        moveCamera(pinchCamera(pinch, local(origin), ratio, area))
        return pinch
      },
    },
    {
      target,
      enabled,
      eventOptions: { passive: false },
      drag: { filterTaps: true, pointer: { capture: true } },
      pinch: { rubberband: false },
    }
  )
}
