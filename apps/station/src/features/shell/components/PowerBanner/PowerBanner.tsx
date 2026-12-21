/* SPDX-License-Identifier: GPL-3.0-or-later */

import { Button } from '@loconet-web-gateway/ui'

import StationIcon from '../../../../components/StationIcon'
import useGateway from '../../../../hooks/useGateway'
import usePowerCommand from '../../../../hooks/usePowerCommand'
import './powerBanner.css'

/**
 * A red banner across the top while track power is off or every loco is stopped, with a button
 * to turn it back on.
 */
export default function PowerBanner() {
  const power = useGateway((state) => state.power.state)
  const synced = useGateway((state) => state.snapshots > 0)
  const { isPending: busy, error: failure, mutate } = usePowerCommand()
  const error = failure?.message ?? null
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
        onClick={() => mutate('on')}
      >
        Turn on
      </Button>
    </div>
  )
}
