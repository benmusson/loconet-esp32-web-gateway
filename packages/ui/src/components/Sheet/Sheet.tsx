/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
import { Drawer } from 'vaul'

import classNames from '../../utils/classNames'
import './sheet.css'

export interface SheetProps {
  label: string
  open: boolean
  onClose: () => void
  className?: string
  children: ReactNode
}

/**
 * A modal sheet attached to the bottom of the screen with a grabber, over a dimmed page. It slides
 * up when opened and closes on a tap outside, Escape or a drag down.
 */
export default function Sheet({
  label,
  open,
  onClose,
  className,
  children,
}: SheetProps) {
  return (
    <Drawer.Root
      open={open}
      noBodyStyles
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="ui-sheet-scrim" />
        <Drawer.Content
          className={classNames('ui-sheet', className)}
          data-modal
          aria-describedby={undefined}
        >
          <Drawer.Title className="visually-hidden">{label}</Drawer.Title>
          <span className="ui-sheet-grabber" aria-hidden />
          <div className="ui-sheet-body">
            <div className="ui-sheet-content">{children}</div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
