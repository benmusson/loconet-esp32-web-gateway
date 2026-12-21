/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type PointerEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
} from 'react'
import { REDUCED_MOTION_QUERY } from '../../utils/mediaQueries'
import nearestDetent from '../../utils/nearestDetent'
import sheetOffset from '../../utils/sheetOffset'
import springEasing from '../../utils/springEasing'
import useMediaQuery from '../useMediaQuery'

const SPRING = springEasing(0.35, 0.85)
const FADE_MS = 220
const SLOP = 8
const NO_DRAG = 'input, textarea, select, [data-sheet-no-drag]'

export interface SheetMotionOptions {
  sheet: RefObject<HTMLElement | null>
  body: RefObject<HTMLElement | null>
  detents: number[]
  index: number
  open: boolean
  dismissible: boolean
  onIndexChange: (index: number) => void
  onClose: () => void
  onClosed: () => void
}

interface Drag {
  pointer: number
  startX: number
  startY: number
  startOffset: number
  lastY: number
  lastTime: number
  velocity: number
  active: boolean
}

function shownOffset(element: HTMLElement): number {
  const transform = getComputedStyle(element).transform
  return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42
}

function translate(offset: number): string {
  return `translate3d(0, ${offset}px, 0)`
}

/**
 * Moves a bottom sheet between its detents: springs to the chosen one, follows a finger dragging
 * it up or down with a rubber band past the ends, settles where a flick was heading, and slides
 * away when closed. With reduced motion it cross-fades into place instead. Only transform and
 * opacity change, so it runs on the compositor.
 * @returns Handlers for the sheet element.
 */
export default function useSheetMotion({
  sheet,
  body,
  detents,
  index,
  open,
  dismissible,
  onIndexChange,
  onClose,
  onClosed,
}: SheetMotionOptions) {
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const tallest = Math.max(0, ...detents)
  const resting = tallest - (detents[index] ?? detents[0] ?? 0)
  const target = open ? resting : tallest
  const placed = useRef<number | null>(null)
  const drag = useRef<Drag | null>(null)
  const dragged = useRef(false)
  const closed = useRef(onClosed)
  closed.current = onClosed

  const place = useCallback(
    (offset: number, animate: boolean, done?: () => void) => {
      const element = sheet.current
      if (!element) return
      const from = placed.current === null ? null : shownOffset(element)
      for (const running of element.getAnimations()) running.cancel()
      placed.current = offset
      if (!animate || from === null || Math.abs(from - offset) < 0.5) {
        element.style.transform = translate(offset)
        done?.()
        return
      }
      if (reduced && offset >= tallest) {
        element
          .animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: FADE_MS,
            fill: 'forwards',
          })
          .finished.then(
            () => {
              element.style.transform = translate(offset)
              done?.()
            },
            () => {}
          )
        return
      }
      element.style.transform = translate(offset)
      const motion = reduced
        ? element.animate([{ opacity: 0.4 }, { opacity: 1 }], {
            duration: FADE_MS,
          })
        : element.animate(
            [{ transform: translate(from) }, { transform: translate(offset) }],
            { duration: SPRING.durationMs, easing: SPRING.easing }
          )
      if (done) motion.finished.then(done, () => {})
    },
    [sheet, reduced, tallest]
  )

  useLayoutEffect(() => {
    const element = sheet.current
    if (!element || tallest === 0) return
    if (placed.current === null && open && dismissible) {
      element.style.transform = translate(tallest)
      placed.current = tallest
    }
    const first = placed.current === null
    place(target, !first, open ? undefined : () => closed.current())
  }, [sheet, place, target, open, dismissible, tallest])

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return
    const element = sheet.current
    const target = event.target as Element
    if (!element || target.closest(NO_DRAG)) return
    if (body.current?.contains(target) && body.current.scrollTop > 0) return
    dragged.current = false
    drag.current = {
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: shownOffset(element),
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      active: false,
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
  }

  const move = (event: globalThis.PointerEvent) => {
    const current = drag.current
    const element = sheet.current
    if (!current || !element || event.pointerId !== current.pointer) return
    const down = event.clientY - current.startY
    if (!current.active) {
      const across = Math.abs(event.clientX - current.startX)
      if (Math.abs(down) < SLOP || Math.abs(down) < across) return
      current.active = true
      dragged.current = true
      for (const running of element.getAnimations()) running.cancel()
      current.startOffset = shownOffset(element)
      current.startY = event.clientY
    }
    const elapsed = Math.max(1, event.timeStamp - current.lastTime)
    const speed = (event.clientY - current.lastY) / elapsed
    current.velocity = current.velocity * 0.2 + speed * 0.8
    current.lastY = event.clientY
    current.lastTime = event.timeStamp
    const offset = sheetOffset(
      current.startOffset + event.clientY - current.startY,
      detents,
      dismissible
    )
    element.style.transform = translate(offset)
    placed.current = offset
  }

  const finish = (event: globalThis.PointerEvent) => {
    const current = drag.current
    if (!current || event.pointerId !== current.pointer) return
    drag.current = null
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', finish)
    window.removeEventListener('pointercancel', finish)
    if (!current.active || placed.current === null) return
    const choice = nearestDetent(
      detents,
      tallest - placed.current,
      -current.velocity,
      dismissible
    )
    if (choice === 'close') onClose()
    else if (choice !== index) onIndexChange(choice)
    else place(target, true)
  }

  const onClickCapture = (event: ReactMouseEvent<HTMLElement>) => {
    if (!dragged.current) return
    dragged.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return { onPointerDown, onClickCapture }
}
