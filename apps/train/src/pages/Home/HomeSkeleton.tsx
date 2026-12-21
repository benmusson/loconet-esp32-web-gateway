/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, useDelayedFlag } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import StationStatus from '../../features/status/components/StationStatus'
import MapBackdrop from '../../features/village/components/MapBackdrop'
import useTrain from '../../hooks/useTrain'
import { settingsResource } from '../../store'

export interface HomeSkeletonProps {
  wide: boolean
  unreachable: boolean
  menu: ReactNode
}

const UNREACHABLE = {
  label: 'Not connected',
  place: "Can't reach the train",
  detail: 'Check the gateway is on and on this network.',
  tone: 'problem' as const,
}

/**
 * The station while the train and its settings are on their way: the village dimmed under a
 * shimmer and the status saying what is happening. If the gateway can't be reached it says so
 * once, with a way to try again.
 */
export default function HomeSkeleton({
  wide,
  unreachable,
  menu,
}: HomeSkeletonProps) {
  const connection = useTrain((state) => state.connection)
  const slow = useDelayedFlag(true, 400)
  const face = unreachable
    ? UNREACHABLE
    : {
        label: slow ? 'One moment' : '',
        place: connection === 'closed' ? 'Looking for the train' : 'Connecting',
        detail: null,
        tone: 'idle' as const,
      }
  return (
    <div
      className="home home-skeleton"
      data-layout={wide ? 'wide' : 'phone'}
      aria-busy={!unreachable}
    >
      <MapBackdrop />
      <div className="home-top">
        <StationStatus
          face={face}
          progress={null}
          accessory={menu}
          busy={!unreachable}
        />
      </div>
      {unreachable && (
        <div className="home-skeleton-bar">
          <Button
            variant="primary"
            size="lg"
            block
            onClick={() => settingsResource.reload()}
          >
            Try again
          </Button>
        </div>
      )}
    </div>
  )
}
