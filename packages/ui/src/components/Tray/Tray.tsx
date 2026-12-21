/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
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

function grabberLabel(index: number, count: number): string {
  return index < count - 1 ? 'Show more' : 'Show less'
}

/**
 * A sheet that stays at the bottom of the screen beside the page and rests at its `detents`
 * (visible heights in pixels, lowest first). It follows a finger dragged anywhere on it, settles
 * on the detent a flick was heading for, and scrolls its content at the tallest one. The grabber
 * steps through the detents on a tap. It is drawn inside `container`, which should fill the
 * screen.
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
      <Drawer.Portal container={container}>
        <Drawer.Content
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
    </Drawer.Root>
  )
}
