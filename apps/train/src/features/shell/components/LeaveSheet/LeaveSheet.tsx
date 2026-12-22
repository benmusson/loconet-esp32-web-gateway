/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'

import SheetPrompt from '../../../../components/SheetPrompt'

export interface LeaveSheetProps {
  open: boolean
  busy: boolean
  onSave?: () => void
  onDiscard: () => void
  onStay: () => void
}

/**
 * Asks what to do with unsaved changes before leaving them: save them (when they can be saved), throw them away,
 * or go back to editing. A tap outside or a swipe down keeps editing.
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
      title={onSave ? 'Save your changes?' : 'Leave without your changes?'}
      onClose={onStay}
      actions={
        <>
          {onSave && (
            <Button
              variant="primary"
              size="lg"
              block
              disabled={busy}
              onClick={onSave}
            >
              Save changes
            </Button>
          )}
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
      {onSave
        ? 'Some changes are not saved yet.'
        : 'Some changes need fixing before they can be saved.'}
    </SheetPrompt>
  )
}
