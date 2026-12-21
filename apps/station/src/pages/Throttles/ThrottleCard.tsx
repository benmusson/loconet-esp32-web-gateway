/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { Badge, Button } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'

import isAcquiring from '../../features/throttles/utils/isAcquiring'
import throttleStateBadge from '../../features/throttles/utils/throttleStateBadge'
import { release } from '../../store'
import DriveControls from './DriveControls'
import ThrottleProblem from './ThrottleProblem'

/**
 * One throttle: its controls while driving, or what went wrong and how to recover.
 */
export default function ThrottleCard({ throttle }: { throttle: Throttle }) {
  const releasing = useMutation({
    mutationFn: () => release(throttle.address),
  })
  const badge = throttleStateBadge(throttle.state)
  const driving = throttle.state === 'in_use'
  const details = [
    throttle.slot === null ? null : `Slot ${throttle.slot}`,
    `${throttle.speed_steps.replace('_', ' ')} steps`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <section
      className="throttle-card"
      data-state={throttle.state}
      aria-label={`Loco ${throttle.address}`}
    >
      <header className="throttle-header">
        <span className="throttle-address">{throttle.address}</span>
        <div className="throttle-heading">
          <Badge tone={badge.tone} dot>
            {badge.label}
          </Badge>
          <span className="throttle-details">{details}</span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          icon="x"
          disabled={releasing.isPending}
          onClick={() => releasing.mutate()}
        >
          {isAcquiring(throttle.state) ? 'Cancel' : 'Release'}
        </Button>
      </header>
      <div className="throttle-body">
        {driving ? (
          <DriveControls throttle={throttle} />
        ) : (
          <ThrottleProblem throttle={throttle} />
        )}
        <ErrorText error={releasing.error} />
      </div>
    </section>
  )
}
