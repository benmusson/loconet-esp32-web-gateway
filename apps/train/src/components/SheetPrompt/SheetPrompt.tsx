/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Sheet } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'
import './sheetPrompt.css'

export interface SheetPromptProps {
  open: boolean
  title: string
  children: ReactNode
  actions: ReactNode
  onClose: () => void
}

/**
 * A question in a sheet from the bottom, with its choices as full-width buttons, for a step that
 * needs a yes before it goes ahead. A tap outside or a swipe down closes it.
 */
export default function SheetPrompt({
  open,
  title,
  children,
  actions,
  onClose,
}: SheetPromptProps) {
  return (
    <Sheet label={title} modal open={open} onClose={onClose}>
      <div className="sheet-prompt">
        <h2 className="sheet-prompt-title">{title}</h2>
        <div className="sheet-prompt-text">{children}</div>
        <div className="sheet-prompt-actions">{actions}</div>
      </div>
    </Sheet>
  )
}
