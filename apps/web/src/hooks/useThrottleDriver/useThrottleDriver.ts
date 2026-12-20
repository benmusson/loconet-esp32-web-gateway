import { coalesce, errorMessage } from '@esp32-web/ui'
import type { DriveRequest, Throttle } from '@loconet-gateway/api'
import { useCallback, useMemo, useRef, useState } from 'react'

import { gateway } from '../../api'
import { gatewayStore } from '../../store'
import clampSpeed from '../../utils/clampSpeed'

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
  const [draft, setDraft] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const dragging = useRef(false)

  const send = useCallback(
    async (request: DriveRequest) => {
      const updated = await gateway.driveThrottle(address, request)
      gatewayStore.dispatch({ type: 'throttleResponse', throttle: updated })
    },
    [address]
  )

  const report = useCallback((thrown: unknown) => {
    setError(errorMessage(thrown))
  }, [])

  const speedSender = useMemo(
    () => coalesce((speed: number) => send({ speed })),
    [send]
  )

  const settle = useCallback(() => {
    if (!dragging.current && !speedSender.busy) setDraft(null)
  }, [speedSender])

  const setSpeed = useCallback(
    (speed: number) => {
      const next = clampSpeed(speed)
      setError(null)
      setDraft(next)
      speedSender.push(next).catch(report).finally(settle)
    },
    [speedSender, report, settle]
  )

  const drive = useCallback(
    (request: DriveRequest) => {
      setError(null)
      send(request).catch(report)
    },
    [send, report]
  )

  const emergencyStop = useCallback(() => {
    const wasSending = speedSender.busy
    speedSender.cancel()
    setDraft(null)
    drive({ emergency_stop: true })
    if (wasSending) {
      speedSender
        .push(0)
        .catch(report)
        .finally(() => drive({ emergency_stop: true }))
    }
  }, [speedSender, drive, report])

  return {
    speed: draft ?? throttle.speed,
    error,
    setSpeed,
    startDrag: () => {
      dragging.current = true
    },
    endDrag: () => {
      dragging.current = false
      settle()
    },
    drive,
    emergencyStop,
  }
}
