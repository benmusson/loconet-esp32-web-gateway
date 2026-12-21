/* SPDX-License-Identifier: GPL-3.0-or-later */

import { gateway } from '@loconet-web-gateway/common'
import { Button, useAsyncAction } from '@loconet-web-gateway/ui'

import StationIcon from '../../../../components/StationIcon'
import useGateway from '../../../../hooks/useGateway'
import './powerBanner.css'

/**
 * A red banner across the top while track power is off or every loco is stopped, with a button
 * to turn it back on.
 */
export default function PowerBanner() {
  const power = useGateway((state) => state.power.state)
  const synced = useGateway((state) => state.snapshots > 0)
  const { busy, error, run } = useAsyncAction()
  if (!synced || (power !== 'off' && power !== 'emergency_stop')) return null
  const stopped = power === 'emergency_stop'

  return (
    <div className="power-banner" role="alert">
      <StationIcon name="power" size={18} />
      <span className="power-banner-text">
        <strong>
          {stopped ? 'Every loco is stopped' : 'Track power is off'}
        </strong>
        <span>
          {error ??
            (stopped
              ? 'Emergency stop is on. Nothing moves until power is turned on.'
              : 'Locos and the train cannot move.')}
        </span>
      </span>
      <Button
        size="sm"
        icon="power"
        disabled={busy}
        onClick={() => run(() => gateway.setPower({ state: 'on' }))}
      >
        Turn on
      </Button>
    </div>
  )
}
