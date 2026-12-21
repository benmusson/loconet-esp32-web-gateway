/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import { useEffect, useRef } from 'react'
import './leaveSheet.css'

export interface LeaveSheetProps {
  busy: boolean
  onSave: () => void
  onDiscard: () => void
  onStay: () => void
}

/**
 * Asks what to do with unsaved settings before leaving them: save, discard or keep editing.
 */
export default function LeaveSheet({
  busy,
  onSave,
  onDiscard,
  onStay,
}: LeaveSheetProps) {
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    sheet.current
      ?.querySelector<HTMLButtonElement>('.leave-sheet-stay')
      ?.focus()
    const stayOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onStay()
    }
    window.addEventListener('keydown', stayOnEscape)
    return () => window.removeEventListener('keydown', stayOnEscape)
  }, [onStay])

  return (
    <div className="leave-sheet-backdrop">
      <div
        ref={sheet}
        className="leave-sheet"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="leave-sheet-title"
        aria-describedby="leave-sheet-text"
      >
        <h2 id="leave-sheet-title">You have unsaved changes</h2>
        <p id="leave-sheet-text">Save them before you go?</p>
        <div className="leave-sheet-actions">
          <Button
            variant="primary"
            icon="check"
            disabled={busy}
            onClick={onSave}
          >
            Save
          </Button>
          <Button variant="ghost" disabled={busy} onClick={onDiscard}>
            Discard
          </Button>
          <Button
            className="leave-sheet-stay"
            variant="secondary"
            disabled={busy}
            onClick={onStay}
          >
            Keep editing
          </Button>
        </div>
      </div>
    </div>
  )
}
