/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import './unsavedBar.css'

export interface UnsavedBarProps {
  dirty: boolean
  message: string
  problem: boolean
  busy: boolean
  onSave: () => void
  onDiscard: () => void
}

/**
 * The bar along the bottom of the settings, always in view: Save and Discard while there are
 * unsaved changes, and a quiet note when everything is saved.
 */
export default function UnsavedBar({
  dirty,
  message,
  problem,
  busy,
  onSave,
  onDiscard,
}: UnsavedBarProps) {
  return (
    <section
      className="unsaved-bar"
      data-problem={problem || undefined}
      data-dirty={dirty || undefined}
      aria-label="Unsaved changes"
    >
      <p role="status">{message}</p>
      <div className="unsaved-bar-actions">
        <Button variant="ghost" disabled={busy || !dirty} onClick={onDiscard}>
          Discard
        </Button>
        <Button
          variant="primary"
          icon="check"
          disabled={busy || !dirty}
          onClick={onSave}
        >
          Save
        </Button>
      </div>
    </section>
  )
}
