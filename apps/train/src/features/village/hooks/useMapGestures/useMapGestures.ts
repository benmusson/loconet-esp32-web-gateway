/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useGesture } from '@use-gesture/react'
import { type RefObject, useRef } from 'react'

import type { MapPoint } from '../../../../utils/geometry'
import {
  clampCamera,
  type EditorCamera,
  type Pinch,
  pinchCamera,
  type Size,
  toWorld,
  zoomBy,
} from '../../utils/editorCamera'
import gestureTap from '../../utils/gestureTap'

/** What a finger or pointer on the map does: edit what is there, draw a new loop, or tap the loop to pick a spot. */
export type MapGestureMode = 'edit' | 'draw' | 'pick'

export interface MapGesturesInput<Hit> {
  target: RefObject<HTMLElement | null>
  enabled: boolean
  mode: MapGestureMode
  size: Size
  camera: EditorCamera
  hitAt: (point: MapPoint, reach: number) => Hit | null
  onCamera: (camera: EditorCamera) => void
  onTap: (point: MapPoint, hit: Hit | null) => void
  onMove: (hit: Hit, from: MapPoint, to: MapPoint, last: boolean) => void
  onStroke: (points: MapPoint[], last: boolean) => void
}

type Drag<Hit> =
  | { kind: 'pan'; camera: EditorCamera }
  | { kind: 'move'; hit: Hit; from: MapPoint }
  | { kind: 'stroke'; points: MapPoint[] }
  | { kind: 'done' }

const REACH_PX = 18
const WHEEL_STEP = 0.0015

/**
 * The map's touch and pointer handling. In edit mode a drag on something, such as a building or a piece of track,
 * moves it, and on open snow pans; a tap picks what is under it. In draw mode a drag draws a line. In pick mode a tap
 * gives its spot and a drag pans. Two fingers or a trackpad pinch zoom round the spot between them, and the mouse
 * wheel zooms round the pointer, in every mode.
 * @param input The element that takes the touches, whether it listens, the mode, the editor's size, the camera, how
 * to find what is under a spot, and what to call as the camera moves, on a tap, as something moves and as a line is
 * drawn.
 */
export default function useMapGestures<Hit>({
  target,
  enabled,
  mode,
  size,
  camera,
  hitAt,
  onCamera,
  onTap,
  onMove,
  onStroke,
}: MapGesturesInput<Hit>): void {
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
      : { kind: 'move', hit, from: spot }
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
          moveCamera(clampCamera({ x: x + dx, y: y + dy, scale }, size))
        } else if (drag.kind === 'move') {
          onMove(drag.hit, drag.from, world(local(xy)), last)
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
        moveCamera(pinchCamera(pinch, local(origin), ratio, size))
        return pinch
      },
      onWheel: ({ event, delta: [, dy] }) => {
        if (event.ctrlKey) return
        event.preventDefault()
        const spot = local([event.clientX, event.clientY])
        moveCamera(zoomBy(view.current, spot, Math.exp(-dy * WHEEL_STEP), size))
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
