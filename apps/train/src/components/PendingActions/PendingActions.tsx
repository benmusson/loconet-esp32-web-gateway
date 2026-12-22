/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import './pendingActions.css'

export interface PendingActionsProps {
  pending: boolean
  saving: boolean
  disabled?: boolean
  onSave: () => void
  onDiscard?: () => void
}

/**
 * The one way to send changes kept until Save: while any are waiting, "Not saved" with Cancel (when they can be
 * thrown away here) and Save.
 */
export default function PendingActions({
  pending,
  saving,
  disabled = false,
  onSave,
  onDiscard,
}: PendingActionsProps) {
  if (!pending && !saving) return null
  return (
    <span className="pending-actions">
      <span className="pending-actions-note">Not saved</span>
      {onDiscard && (
        <Button variant="ghost" size="sm" disabled={saving} onClick={onDiscard}>
          Cancel
        </Button>
      )}
      <Button
        variant="primary"
        size="sm"
        disabled={disabled || saving}
        onClick={onSave}
      >
        {saving ? 'Saving…' : 'Save'}
      </Button>
    </span>
  )
}
