import { Badge, Button, Card, useAsyncAction } from '@esp32-web/ui'
import type { Throttle } from '@loconet-gateway/api'

import { ErrorText } from '@loconet-gateway/common'
import { release } from '../../store'
import isAcquiring from '../../utils/isAcquiring'
import throttleStateBadge from '../../utils/throttleStateBadge'
import DriveControls from './DriveControls'
import ThrottleProblem from './ThrottleProblem'

/**
 * One throttle: its controls while driving, or what went wrong and how to recover.
 */
export default function ThrottleCard({ throttle }: { throttle: Throttle }) {
  const releasing = useAsyncAction()
  const badge = throttleStateBadge(throttle.state)
  const driving = throttle.state === 'in_use'
  const details = [
    throttle.slot === null ? null : `Slot ${throttle.slot}`,
    `${throttle.speed_steps.replace('_', ' ')} speed steps`,
  ]

  return (
    <Card
      className="throttle-card"
      muted={!driving}
      aria-label={`Loco ${throttle.address}`}
      title={
        <span className="throttle-title">
          <span className="throttle-address">{throttle.address}</span>
          <Badge tone={badge.tone} dot>
            {badge.label}
          </Badge>
        </span>
      }
      description={details.filter(Boolean).join(' · ')}
      actions={
        <Button
          size="sm"
          variant="ghost"
          icon="x"
          disabled={releasing.busy}
          onClick={() => releasing.run(() => release(throttle.address))}
        >
          {isAcquiring(throttle.state) ? 'Cancel' : 'Release'}
        </Button>
      }
    >
      {driving ? (
        <DriveControls throttle={throttle} />
      ) : (
        <ThrottleProblem throttle={throttle} />
      )}
      <ErrorText error={releasing.error} />
    </Card>
  )
}
