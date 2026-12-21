/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { PowerCommand } from '@loconet-web-gateway/common'
import { Button, Icon } from '@loconet-web-gateway/ui'

import useGateway from '../../../../hooks/useGateway'
import usePowerCommand from '../../../../hooks/usePowerCommand'
import powerLook from '../../../../utils/powerLook'
import './powerControl.css'

export interface PowerControlProps {
  variant: 'side' | 'rail' | 'header'
}

/**
 * Track power state with a button to switch it and one to stop every loco. In the narrow sidebar
 * rail they are icons; in the phone header only the power switch shows, since Stop all floats at
 * the bottom of the screen.
 */
export default function PowerControl({ variant }: PowerControlProps) {
  const power = useGateway((state) => state.power.state)
  const { isPending: busy, error: failure, mutate } = usePowerCommand()
  const error = failure?.message ?? null
  const look = powerLook(power)
  const send = (command: PowerCommand) => mutate(command)
  const rail = variant === 'rail'

  return (
    <div
      className="power-control"
      data-variant={variant}
      data-state={power}
      title={error ?? undefined}
    >
      <button
        type="button"
        className="power-toggle"
        disabled={busy}
        aria-label={look.actionLabel}
        title={rail ? `${look.label}. ${look.action}.` : undefined}
        onClick={() => send(look.command)}
      >
        {variant === 'header' && <Icon name="power" size={14} />}
        <span className="power-lamp" aria-hidden />
        {!rail && (
          <span className="power-text">
            <span className="power-state">
              {error ? 'Command failed' : look.label}
            </span>
            <span className="power-action">{look.action}</span>
          </span>
        )}
      </button>
      {variant !== 'header' && (
        <Button
          size="lg"
          variant="danger"
          icon="octagonX"
          disabled={busy}
          className="power-stop"
          title="Stop all"
          aria-label={rail ? 'Stop all' : undefined}
          onClick={() => send('emergency_stop')}
        >
          {rail ? undefined : 'Stop all'}
        </Button>
      )}
    </div>
  )
}
