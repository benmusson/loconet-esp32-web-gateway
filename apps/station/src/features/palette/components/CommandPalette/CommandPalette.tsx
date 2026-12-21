/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { mergeProps, Overlay, useDialog, useModalOverlay } from 'react-aria'
import { useOverlayTriggerState } from 'react-stately'

import PaletteSearch from './PaletteSearch'
import './commandPalette.css'

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const state = useOverlayTriggerState({
    isOpen: true,
    onOpenChange: (open) => {
      if (!open) onClose()
    },
  })
  const { modalProps, underlayProps } = useModalOverlay(
    { isDismissable: true },
    state,
    ref
  )
  const { dialogProps } = useDialog({ 'aria-label': 'Commands' }, ref)
  return (
    <div className="palette-underlay" {...underlayProps}>
      <div
        ref={ref}
        className="palette"
        {...mergeProps(modalProps, dialogProps)}
      >
        <PaletteSearch onClose={onClose} />
      </div>
    </div>
  )
}

/**
 * A search box of commands: type an address to drive a loco or set a switch, or words to jump to a
 * page, switch track power or run the train. Arrow keys pick, Enter runs the best match for what
 * was typed, Escape or a tap outside closes. A toast reports the result.
 */
export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  if (!open) return null
  return (
    <Overlay>
      <PaletteDialog onClose={onClose} />
    </Overlay>
  )
}
