/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useCoalescedSpeed } from '@loconet-web-gateway/common'
import { errorMessage } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import { driveTrain } from '../../../../store'

export interface ManualSpeed {
  speed: number | null
  error: string | null
  setSpeed: (speed: number) => void
  startDrag: () => void
  endDrag: () => void
}

const sendSpeed = (speed: number) => driveTrain({ speed })

/**
 * Drive the train's speed by hand. Changes are coalesced so dragging sends at most one request
 * at a time, and the requested speed shows until the gateway has taken it.
 * @param limit The highest speed allowed.
 */
export default function useManualSpeed(limit: number): ManualSpeed {
  const [error, setError] = useState<string | null>(null)
  const coalesced = useCoalescedSpeed(sendSpeed, limit)

  return {
    speed: coalesced.draft,
    error,
    setSpeed: (speed) => {
      setError(null)
      coalesced
        .setSpeed(speed)
        .catch((thrown) => setError(errorMessage(thrown)))
    },
    startDrag: coalesced.startDrag,
    endDrag: coalesced.endDrag,
  }
}
