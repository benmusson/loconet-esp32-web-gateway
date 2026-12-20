import type { StatusDescription } from '../../utils/describeStatus'
import './statusHeadline.css'

/**
 * The train's state in big plain words, read out to screen readers as it changes.
 */
export default function StatusHeadline({
  status,
}: {
  status: StatusDescription
}) {
  return (
    <div className="status-headline" data-tone={status.tone} aria-live="polite">
      <p className="status-headline-text">{status.headline}</p>
      {status.detail && (
        <p className="status-headline-detail">{status.detail}</p>
      )}
    </div>
  )
}
