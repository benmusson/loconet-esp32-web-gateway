/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import { useGesture } from '@use-gesture/react'
import { type RefObject, useState } from 'react'

import buildingAt from '../../utils/buildingAt'
import {
  clampCamera,
  type EditorCamera,
  type Size,
  toWorld,
  zoomAround,
} from '../../utils/editorCamera'
import { PLAN_HEIGHT, PLAN_WIDTH } from '../../utils/villagePlan'

/** A building on its way somewhere under a finger. */
export interface Carried {
  id: number
  x: number
  y: number
}

export interface EditorGesturesInput {
  target: RefObject<HTMLElement | null>
  size: Size
  camera: EditorCamera
  buildings: readonly VillageBuilding[]
  onCamera: (camera: EditorCamera) => void
  onTap: (id: number | null) => void
  onDrop: (carried: Carried) => void
}

type Drag =
  | { kind: 'carry'; id: number; offset: { x: number; y: number } }
  | { kind: 'pan'; camera: EditorCamera }
  | { kind: 'done' }

interface Pinch {
  camera: EditorCamera
  world: { x: number; y: number }
}

const REACH_PX = 14

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

/**
 * The editor's touch handling. One finger on a building carries it, one finger on open snow pans, two fingers pinch
 * to zoom round the spot between them, and a tap picks the building under it, or nothing. A pinch that starts while a
 * building is carried puts it back.
 * @param input The element that takes the touches, its size, the camera, the buildings, and what to call as the
 * camera moves, on a tap and when a building is let go.
 * @returns The building being carried, if any.
 */
export default function useEditorGestures({
  target,
  size,
  camera,
  buildings,
  onCamera,
  onTap,
  onDrop,
}: EditorGesturesInput): Carried | null {
  const [carried, setCarried] = useState<Carried | null>(null)
  const local = ([x, y]: [number, number]) => {
    const rect = target.current?.getBoundingClientRect()
    return { x: x - (rect?.left ?? 0), y: y - (rect?.top ?? 0) }
  }
  const touched = (point: { x: number; y: number }) =>
    buildingAt(buildings, toWorld(camera, point), REACH_PX / camera.scale)

  function start(point: { x: number; y: number }): Drag {
    const hit = touched(point)
    if (!hit) return { kind: 'pan', camera }
    const world = toWorld(camera, point)
    return {
      kind: 'carry',
      id: hit.id,
      offset: { x: world.x - hit.x, y: world.y - hit.y },
    }
  }

  function carry(
    drag: Extract<Drag, { kind: 'carry' }>,
    point: { x: number; y: number }
  ): Carried {
    const world = toWorld(camera, point)
    return {
      id: drag.id,
      x: Math.round(clamp(world.x - drag.offset.x, 0, PLAN_WIDTH)),
      y: Math.round(clamp(world.y - drag.offset.y, 0, PLAN_HEIGHT)),
    }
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
        pinching,
        memo,
      }) => {
        const point = local(xy)
        if (tap) {
          setCarried(null)
          if (last) onTap(touched(point)?.id ?? null)
          return { kind: 'done' }
        }
        const drag: Drag =
          first || !memo ? start(local(initial)) : (memo as Drag)
        if (pinching || drag.kind === 'done') {
          setCarried(null)
          return { kind: 'done' }
        }
        if (drag.kind === 'pan') {
          const { x, y, scale } = drag.camera
          onCamera(clampCamera({ x: x + dx, y: y + dy, scale }, size))
          return drag
        }
        const spot = carry(drag, point)
        setCarried(last ? null : spot)
        if (last) onDrop(spot)
        return drag
      },
      onPinch: ({ origin, movement: [ratio], first, memo }) => {
        const pinch: Pinch =
          first || !memo
            ? { camera, world: toWorld(camera, local(origin)) }
            : (memo as Pinch)
        const scale = pinch.camera.scale * ratio
        onCamera(
          clampCamera(zoomAround(pinch.world, local(origin), scale), size)
        )
        return pinch
      },
    },
    {
      target,
      eventOptions: { passive: false },
      drag: { filterTaps: true, pointer: { capture: true } },
      pinch: { rubberband: false },
    }
  )

  return carried
}
