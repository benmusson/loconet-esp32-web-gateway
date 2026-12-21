/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ModalDialog } from '@loconet-web-gateway/ui'

import PaletteSearch from './PaletteSearch'
import './commandPalette.css'

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

/**
 * A search box of commands: type an address to drive a loco or set a switch, or words to jump to a
 * page, switch track power or run the train. Arrow keys pick, Enter runs the best match for what
 * was typed, Escape or a tap outside closes. A toast reports the result.
 */
export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  return (
    <ModalDialog
      open={open}
      className="palette"
      aria-label="Commands"
      onClose={onClose}
    >
      {open && <PaletteSearch onClose={onClose} />}
    </ModalDialog>
  )
}
