/* SPDX-License-Identifier: GPL-3.0-or-later */

import { Icon } from '@loconet-web-gateway/ui'

import usePowerCommand from '../../../../hooks/usePowerCommand'

import './stopAllButton.css'

/**
 * A round red button in the middle of the phone's bottom bar, labelled below like the tabs, that
 * stops every loco at once.
 */
export default function StopAllButton() {
  const { isPending: busy, error: failure, mutate } = usePowerCommand()
  const error = failure?.message ?? null
  return (
    <button
      type="button"
      className="stop-all-button"
      disabled={busy}
      title={error ?? 'Stop all locos'}
      aria-label="Stop all locos"
      onClick={() => mutate('emergency_stop')}
    >
      <span className="stop-all-dot">
        <Icon name="octagonX" size={18} />
      </span>
      <span className="stop-all-label">Stop all</span>
    </button>
  )
}
