/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, useEffect, useRef } from 'react'

export interface ModalDialogProps {
  open: boolean
  className?: string
  'aria-label': string
  onClose: () => void
  children: ReactNode
}

/**
 * A modal `<dialog>` shown while `open`. Escape or a tap on the backdrop calls `onClose`.
 */
export default function ModalDialog({
  open,
  className,
  onClose,
  children,
  ...aria
}: ModalDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      className={className}
      {...aria}
      onClose={onClose}
      onPointerDown={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      {children}
    </dialog>
  )
}
