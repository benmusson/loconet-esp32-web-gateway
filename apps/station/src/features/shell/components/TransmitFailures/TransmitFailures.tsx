/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Alert, Button } from '@loconet-web-gateway/ui'
import useGateway from '../../../../hooks/useGateway'
import { gatewayStore } from '../../../../store'
import transmitLabel from '../../../../utils/transmitLabel'

/**
 * The latest messages the gateway failed to send, until dismissed.
 */
export default function TransmitFailures() {
  const failures = useGateway((state) => state.failures)
  const latest = failures.at(-1)
  if (!latest?.transmit) return null
  const earlier = failures.length - 1

  return (
    <Alert
      tone="danger"
      title={`${latest.packet.name} was not sent: ${transmitLabel(latest.transmit).toLowerCase()}`}
      actions={
        <Button
          size="sm"
          onClick={() => gatewayStore.dispatch({ type: 'dismissFailures' })}
        >
          Dismiss
        </Button>
      }
    >
      {earlier > 0
        ? `${earlier} earlier ${earlier === 1 ? 'failure' : 'failures'}. See the monitor for details.`
        : 'See the monitor for details.'}
    </Alert>
  )
}
