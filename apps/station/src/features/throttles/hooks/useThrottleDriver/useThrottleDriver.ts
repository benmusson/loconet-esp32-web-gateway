/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { DriveRequest, Throttle } from '@loconet-web-gateway/api'
import { errorMessage, useCoalescedValue } from '@loconet-web-gateway/ui'
import { useCallback, useState } from 'react'

import { driveThrottle } from '../../../../store'
import clampSpeed from '../../../../utils/clampSpeed'

export interface ThrottleDriver {
  speed: number
  error: string | null
  setSpeed: (speed: number) => void
  startDrag: () => void
  endDrag: () => void
  drive: (request: DriveRequest) => void
  emergencyStop: () => void
}

/**
 * Drive one loco. Speed changes are coalesced so dragging the slider sends at most one request at
 * a time, and the slider shows the requested speed until the gateway has taken it.
 * @param throttle The throttle as the store has it.
 */
export default function useThrottleDriver(throttle: Throttle): ThrottleDriver {
  const { address } = throttle
  const [error, setError] = useState<string | null>(null)
  const report = useCallback((thrown: unknown) => {
    setError(errorMessage(thrown))
  }, [])
  const speed = useCoalescedValue(
    useCallback(
      (value: number) => driveThrottle(address, { speed: value }),
      [address]
    )
  )

  const drive = useCallback(
    (request: DriveRequest) => {
      setError(null)
      driveThrottle(address, request).catch(report)
    },
    [address, report]
  )

  const emergencyStop = () => {
    const wasSending = speed.sender.busy
    speed.cancel()
    drive({ emergency_stop: true })
    if (wasSending) {
      speed.sender
        .push(0)
        .catch(report)
        .finally(() => drive({ emergency_stop: true }))
    }
  }

  return {
    speed: speed.draft ?? throttle.speed,
    error,
    setSpeed: (value) => {
      setError(null)
      speed.set(clampSpeed(value)).catch(report)
    },
    startDrag: speed.startDrag,
    endDrag: speed.endDrag,
    drive,
    emergencyStop,
  }
}
