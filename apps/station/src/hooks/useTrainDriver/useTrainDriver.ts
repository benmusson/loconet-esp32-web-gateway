import { coalesce, errorMessage } from '@esp32-web/ui'
import type { Direction, TrainDrive, TrainStatus } from '@loconet-gateway/api'
import { clampSpeed, gateway } from '@loconet-gateway/common'
import { useCallback, useMemo, useRef, useState } from 'react'

import { gatewayStore } from '../../store'

export interface TrainDriver {
  speed: number
  error: string | null
  busy: boolean
  setSpeed: (speed: number) => void
  startDrag: () => void
  endDrag: () => void
  setFunction: (number: number, on: boolean) => void
  setDirection: (direction: Direction) => void
  start: () => void
  finish: () => void
  stop: () => void
}

/**
 * Drive the Christmas Train through its own endpoints. Speed changes are coalesced like a
 * throttle's, and every response updates the store.
 * @param train The train as the store has it.
 */
export default function useTrainDriver(train: TrainStatus): TrainDriver {
  const [draft, setDraft] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const dragging = useRef(false)

  const apply = useCallback(async (request: Promise<TrainStatus>) => {
    gatewayStore.dispatch({ type: 'trainResponse', train: await request })
  }, [])

  const report = useCallback((thrown: unknown) => {
    setError(errorMessage(thrown))
  }, [])

  const speedSender = useMemo(
    () => coalesce((speed: number) => apply(gateway.driveTrain({ speed }))),
    [apply]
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

  const command = useCallback(
    (request: () => Promise<TrainStatus>) => {
      setError(null)
      setBusy(true)
      apply(request())
        .catch(report)
        .finally(() => setBusy(false))
    },
    [apply, report]
  )

  const drive = useCallback(
    (request: TrainDrive) => {
      setError(null)
      apply(gateway.driveTrain(request)).catch(report)
    },
    [apply, report]
  )

  return {
    speed: draft ?? train.speed,
    error,
    busy,
    setSpeed,
    startDrag: () => {
      dragging.current = true
    },
    endDrag: () => {
      dragging.current = false
      settle()
    },
    setFunction: (number, on) => drive({ functions: { [number]: on } }),
    setDirection: (direction) => drive({ direction }),
    start: () => command(gateway.startTrain),
    finish: () => command(gateway.finishTrain),
    stop: () => {
      speedSender.cancel()
      setDraft(null)
      command(gateway.stopTrain)
    },
  }
}
