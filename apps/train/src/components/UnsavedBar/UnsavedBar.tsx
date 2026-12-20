import { Button } from '@esp32-web/ui'
import './unsavedBar.css'

export interface UnsavedBarProps {
  message: string
  problem: boolean
  busy: boolean
  onSave: () => void
  onDiscard: () => void
}

/**
 * The bar along the bottom of the screen while there are unsaved changes.
 */
export default function UnsavedBar({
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
      aria-label="Unsaved changes"
    >
      <p role="status">{message}</p>
      <div className="unsaved-bar-actions">
        <Button variant="ghost" disabled={busy} onClick={onDiscard}>
          Discard
        </Button>
        <Button variant="primary" icon="check" disabled={busy} onClick={onSave}>
          Save
        </Button>
      </div>
    </section>
  )
}
