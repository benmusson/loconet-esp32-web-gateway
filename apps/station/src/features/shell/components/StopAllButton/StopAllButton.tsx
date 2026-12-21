/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, useAsyncAction } from '@esp32-web/ui'
import { gateway } from '@loconet-gateway/common'

import './stopAllButton.css'

/**
 * A round red button in the middle of the phone's bottom bar, labelled below like the tabs, that
 * stops every loco at once.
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
      onClick={() => run(() => gateway.setPower({ state: 'emergency_stop' }))}
    >
      <span className="stop-all-dot">
        <Icon name="octagonX" size={18} />
      </span>
      <span className="stop-all-label">Stop all</span>
    </button>
  )
}
