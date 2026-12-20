import { Badge, Button, type Tone, useAsyncAction } from '@esp32-web/ui'
import type { Power } from '@loconet-gateway/api'
import { gateway, type PowerCommand } from '@loconet-gateway/common'

import useGateway from '../../hooks/useGateway'
import './powerControl.css'

const badges: Record<Power['state'], { label: string; tone: Tone }> = {
  on: { label: 'Track on', tone: 'success' },
  off: { label: 'Track off', tone: 'neutral' },
  emergency_stop: { label: 'Stopped', tone: 'danger' },
  unknown: { label: 'Power unknown', tone: 'outline' },
}

/**
 * Track power state with buttons to switch it and to stop every loco.
 */
export default function PowerControl() {
  const power = useGateway((state) => state.power.state)
  const { busy, error, run } = useAsyncAction()
  const badge = badges[power]
  const send = (command: PowerCommand) => run(() => gateway.setPower(command))

  return (
    <div className="power-control" title={error ?? undefined}>
      <Badge tone={error ? 'danger' : badge.tone} dot>
        {error ? 'Power command failed' : badge.label}
      </Badge>
      <Button
        size="sm"
        icon="power"
        disabled={busy}
        onClick={() => send(power === 'on' ? 'off' : 'on')}
        aria-label={
          power === 'on' ? 'Switch track power off' : 'Switch track power on'
        }
      >
        {power === 'on' ? 'Off' : 'On'}
      </Button>
      <Button
        size="sm"
        variant="danger"
        icon="octagonX"
        disabled={busy}
        onClick={() => send('emergency_stop')}
      >
        Stop all
      </Button>
    </div>
  )
}
