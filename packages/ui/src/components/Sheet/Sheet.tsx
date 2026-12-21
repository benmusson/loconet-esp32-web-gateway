/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import useElementSize from '../../hooks/useElementSize'
import useSheetMotion from '../../hooks/useSheetMotion'
import classNames from '../../utils/classNames'
import './sheet.css'

export interface SheetProps {
  label: string
  detents?: number[]
  detent?: number
  onDetentChange?: (index: number) => void
  modal?: boolean
  open?: boolean
  onClose?: () => void
  className?: string
  children: ReactNode
}

function grabberLabel(index: number, count: number): string {
  return index < count - 1 ? 'Show more' : 'Show less'
}

/**
 * A sheet attached to the bottom of the screen with a grabber. It rests at its `detents`
 * (visible heights in pixels, lowest first; its content's height when left out), springs between
 * them, and follows a finger dragged anywhere on it but its form fields. The grabber steps
 * through the detents on a tap. A `modal` sheet dims the page, sits above everything and closes
 * on a tap outside, Escape or a drag down.
 */
export default function Sheet({
  label,
  detents,
  detent = 0,
  onDetentChange,
  modal = false,
  open = true,
  onClose,
  className,
  children,
}: SheetProps) {
  const sheet = useRef<HTMLElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [measure, measured] = useElementSize<HTMLElement>()
  const attach = useCallback(
    (element: HTMLElement | null) => {
      sheet.current = element
      measure(element)
    },
    [measure]
  )
  const [present, setPresent] = useState(open)
  const stops = detents ?? [Math.ceil(measured.height)]
  const index = Math.min(detent, stops.length - 1)
  const close = () => onClose?.()
  const change = (next: number) => onDetentChange?.(next)

  useEffect(() => {
    if (open) setPresent(true)
  }, [open])

  useEffect(() => {
    const element = dialog.current
    if (!element || !present || element.open) return
    element.showModal()
    sheet.current?.focus({ preventScroll: true })
  }, [present])

  const motion = useSheetMotion({
    sheet,
    body,
    detents: stops,
    index,
    open,
    dismissible: modal,
    onIndexChange: change,
    onClose: close,
    onClosed: () => setPresent(false),
  })

  if (!present) return null

  const panel = (
    <section
      ref={attach}
      className={classNames('ui-sheet', className)}
      data-modal={modal || undefined}
      data-expanded={index === stops.length - 1 || undefined}
      aria-label={label}
      tabIndex={modal ? -1 : undefined}
      style={detents ? { height: Math.max(0, ...detents) } : undefined}
      {...motion}
    >
      {stops.length > 1 ? (
        <button
          type="button"
          className="ui-sheet-grabber"
          aria-label={grabberLabel(index, stops.length)}
          aria-expanded={index > 0}
          onClick={() => change(index < stops.length - 1 ? index + 1 : 0)}
        />
      ) : (
        <span className="ui-sheet-grabber" aria-hidden />
      )}
      <div ref={body} className="ui-sheet-body">
        <div className="ui-sheet-content">{children}</div>
      </div>
    </section>
  )

  if (!modal) return panel

  return (
    <dialog
      ref={dialog}
      className="ui-sheet-dialog"
      aria-label={label}
      data-open={open || undefined}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="ui-sheet-scrim" onClick={close} aria-hidden />
      {panel}
    </dialog>
  )
}
