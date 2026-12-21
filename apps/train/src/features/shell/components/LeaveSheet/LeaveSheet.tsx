/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'

import SheetPrompt from '../../../../components/SheetPrompt'

export interface LeaveSheetProps {
  open: boolean
  busy: boolean
  onSave: () => void
  onDiscard: () => void
  onStay: () => void
}

/**
 * Asks what to do with unsaved settings before leaving them: save them, throw them away, or go
 * back to editing. A tap outside or a swipe down keeps editing.
 */
export default function LeaveSheet({
  open,
  busy,
  onSave,
  onDiscard,
  onStay,
}: LeaveSheetProps) {
  return (
    <SheetPrompt
      open={open}
      title="Save your changes?"
      onClose={onStay}
      actions={
        <>
          <Button
            variant="primary"
            size="lg"
            block
            disabled={busy}
            onClick={onSave}
          >
            Save changes
          </Button>
          <Button
            className="sheet-prompt-danger"
            variant="secondary"
            size="lg"
            block
            disabled={busy}
            onClick={onDiscard}
          >
            Discard changes
          </Button>
          <Button
            variant="ghost"
            size="lg"
            block
            disabled={busy}
            onClick={onStay}
          >
            Keep editing
          </Button>
        </>
      }
    >
      Some settings have changed but are not saved yet.
    </SheetPrompt>
  )
}
