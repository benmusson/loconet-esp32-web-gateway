import { Icon, useAsyncAction } from '@esp32-web/ui'
import { gateway } from '@loconet-gateway/common'

import './stopAllButton.css'

/**
 * A round red button in the middle of the phone's bottom bar that stops every loco at once.
 */
export default function StopAllButton() {
  const { busy, error, run } = useAsyncAction()
  return (
    <button
      type="button"
      className="stop-all-button"
      disabled={busy}
      title={error ?? 'Stop all locos'}
      aria-label="Stop all locos"
      onClick={() => run(() => gateway.setPower('emergency_stop'))}
    >
      <Icon name="octagonX" size={20} />
      <span>Stop all</span>
    </button>
  )
}
