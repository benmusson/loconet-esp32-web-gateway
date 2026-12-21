/* SPDX-License-Identifier: GPL-3.0-or-later */
import * as Dialog from '@radix-ui/react-dialog'
import { type ReactNode, useEffect, useState } from 'react'
import { Drawer } from 'vaul'

import classNames from '../../utils/classNames'
import snapPoint, { snapIndex } from '../../utils/snapPoint'
import '../Sheet/sheet.css'

export interface TrayProps {
  label: string
  detents: number[]
  detent: number
  onDetentChange: (index: number) => void
  container: HTMLElement | null
  className?: string
  children: ReactNode
}

const DRAG_CLASS = 'vaul-dragging'

function grabberLabel(index: number, count: number): string {
  return index < count - 1 ? 'Show more' : 'Show less'
}

/**
 * A sheet that stays at the bottom of the screen beside the page and rests at its `detents`
 * (visible heights in pixels, lowest first). It follows a finger dragged anywhere on it, settles
 * on the detent a flick was heading for, and scrolls its content at the tallest one. The grabber
 * steps through the detents on a tap. It is drawn inside `container`, which should fill the
 * screen. Dragging it lets go of any button under the finger, so the drag never presses it. Vaul
 * does not hand `modal={false}` on to its Radix dialog, so a dialog root of its own
 * keeps the page around the tray reachable by focus and screen readers.
 */
export default function Tray({
  label,
  detents,
  detent,
  onDetentChange,
  container,
  className,
  children,
}: TrayProps) {
  const points = detents.map(snapPoint)
  const index = Math.min(detent, points.length - 1)
  const tallest = Math.max(0, ...detents)
  const step = () => onDetentChange(index < points.length - 1 ? index + 1 : 0)
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!sheet) return
    let dragging = false
    const watch = new MutationObserver(() => {
      const started = sheet.classList.contains(DRAG_CLASS) && !dragging
      dragging = sheet.classList.contains(DRAG_CLASS)
      if (started) {
        document.dispatchEvent(
          new PointerEvent('pointercancel', { bubbles: true })
        )
      }
    })
    watch.observe(sheet, { attributeFilter: ['class'] })
    return () => watch.disconnect()
  }, [sheet])

  return (
    <Drawer.Root
      open
      defaultOpen
      modal={false}
      dismissible={false}
      noBodyStyles
      disablePreventScroll
      container={container}
      snapPoints={points}
      activeSnapPoint={points[index]}
      setActiveSnapPoint={(point) => onDetentChange(snapIndex(points, point))}
    >
      <Dialog.Root open modal={false}>
        <Drawer.Portal container={container}>
          <Drawer.Content
            ref={setSheet}
            className={classNames('ui-sheet ui-tray', className)}
            data-expanded={index === points.length - 1 || undefined}
            aria-describedby={undefined}
            style={{ height: tallest }}
          >
            <Drawer.Title className="visually-hidden">{label}</Drawer.Title>
            {points.length > 1 ? (
              <button
                type="button"
                className="ui-sheet-grabber"
                aria-label={grabberLabel(index, points.length)}
                aria-expanded={index > 0}
                onClick={step}
              />
            ) : (
              <span className="ui-sheet-grabber" aria-hidden />
            )}
            <div className="ui-sheet-body">
              <div className="ui-sheet-content">{children}</div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Dialog.Root>
    </Drawer.Root>
  )
}
