/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useGesture } from '@use-gesture/react'
import { type RefObject, useEffect, useRef, useState } from 'react'
import edgePush, { type ClearArea } from '../../utils/edgePush'
import {
  clampCamera,
  type EditorCamera,
  type Pinch,
  pinchCamera,
  toWorld,
} from '../../utils/editorCamera'
import gestureTap from '../../utils/gestureTap'
import itemAt, { type MapItem } from '../../utils/itemAt'
import { PLAN_HEIGHT, PLAN_WIDTH } from '../../utils/villagePlan'

/** A building or piece of scenery on its way somewhere under a finger. */
export interface Carried {
  id: number
  x: number
  y: number
}

export interface EditorGesturesInput {
  target: RefObject<HTMLElement | null>
  enabled: boolean
  area: ClearArea
  camera: EditorCamera
  items: readonly MapItem[]
  onCamera: (camera: EditorCamera) => void
  onTap: (id: number | null, spot: { x: number; y: number }) => void
  onCarry: (id: number) => void
  onDrop: (carried: Carried) => void
}

interface Carry {
  id: number
  offset: { x: number; y: number }
  point: { x: number; y: number }
}

type Drag =
  { kind: 'carry' } | { kind: 'pan'; camera: EditorCamera } | { kind: 'done' }

const REACH_PX = 14

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

/**
 * The editor's touch handling. One finger on an item, such as a building, carries it wherever the finger goes, over the track too, and
 * pans the map when it nears an edge; one finger on open snow pans; two fingers pinch to zoom round the spot between
 * them; and a tap picks the building under it, or nothing. Where a carried building may stand is judged only when it
 * is let go. A pinch that starts while a building is carried puts it back. Nothing happens while it is not enabled.
 * @param input The element that takes the touches, the part of it a finger can see, the camera, the items a finger can carry, and
 * what to call as the camera moves, on a tap, when a building is picked up and when it is let go.
 * @returns The building being carried, if any.
 */
export default function useEditorGestures({
  target,
  enabled,
  area,
  camera,
  items,
  onCamera,
  onTap,
  onCarry,
  onDrop,
}: EditorGesturesInput): Carried | null {
  const [carried, setCarried] = useState<Carried | null>(null)
  const view = useRef(camera)
  view.current = camera
  const carry = useRef<Carry | null>(null)
  const frame = useRef(0)
  const latest = useRef({ area, onCamera })
  latest.current = { area, onCamera }

  const local = ([x, y]: [number, number]) => {
    const rect = target.current?.getBoundingClientRect()
    return { x: x - (rect?.left ?? 0), y: y - (rect?.top ?? 0) }
  }
  const touched = (point: { x: number; y: number }) => {
    const now = view.current
    return itemAt(items, toWorld(now, point), REACH_PX / now.scale)
  }
  const spot = ({ id, offset, point }: Carry): Carried => {
    const world = toWorld(view.current, point)
    return {
      id,
      x: Math.round(clamp(world.x - offset.x, 0, PLAN_WIDTH)),
      y: Math.round(clamp(world.y - offset.y, 0, PLAN_HEIGHT)),
    }
  }
  const moveCamera = (next: EditorCamera) => {
    view.current = next
    latest.current.onCamera(next)
  }

  const follow = () => {
    const held = carry.current
    if (!held) return
    const { area: now } = latest.current
    const step = edgePush(held.point, now)
    if (step.x !== 0 || step.y !== 0) {
      const { x, y, scale } = view.current
      moveCamera(clampCamera({ x: x + step.x, y: y + step.y, scale }, now))
      setCarried(spot(held))
    }
    frame.current = requestAnimationFrame(follow)
  }
  const letGo = () => {
    cancelAnimationFrame(frame.current)
    carry.current = null
    setCarried(null)
  }
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function start(point: { x: number; y: number }): Drag {
    const hit = touched(point)
    if (!hit) return { kind: 'pan', camera: view.current }
    const world = toWorld(view.current, point)
    carry.current = {
      id: hit.id,
      offset: { x: world.x - hit.x, y: world.y - hit.y },
      point,
    }
    frame.current = requestAnimationFrame(follow)
    onCarry(hit.id)
    return { kind: 'carry' }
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
        const point = local(xy)
        if (tap) {
          letGo()
          if (gestureTap({ tap, down })) {
            onTap(touched(point)?.id ?? null, toWorld(view.current, point))
          }
          return { kind: 'done' }
        }
        const drag: Drag =
          first || !memo ? start(local(initial)) : (memo as Drag)
        if (pinching || drag.kind === 'done') {
          letGo()
          return { kind: 'done' }
        }
        if (drag.kind === 'pan') {
          const { x, y, scale } = drag.camera
          moveCamera(clampCamera({ x: x + dx, y: y + dy, scale }, area))
          return drag
        }
        const held = carry.current
        if (!held) return { kind: 'done' }
        held.point = point
        const now = spot(held)
        if (last) {
          letGo()
          onDrop(now)
        } else {
          setCarried(now)
        }
        return drag
      },
      onPinch: ({ origin, movement: [ratio], first, memo }) => {
        const pinch: Pinch =
          first || !memo
            ? {
                camera: view.current,
                world: toWorld(view.current, local(origin)),
              }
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

  return carried
}
