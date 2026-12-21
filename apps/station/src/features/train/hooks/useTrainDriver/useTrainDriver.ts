/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Direction,
  TrainDrive,
  TrainStatus,
} from '@loconet-web-gateway/api'
import { gateway } from '@loconet-web-gateway/common'
import { errorMessage, useCoalescedValue } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import { applyTrainResponse } from '../../../../store'
import clampSpeed from '../../../../utils/clampSpeed'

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

const sendSpeed = (speed: number) =>
  applyTrainResponse(gateway.driveTrain({ speed }))

/**
 * Drive the Christmas Train through its own endpoints. Speed changes are coalesced like a
 * throttle's, and every response updates the store.
 * @param train The train as the store has it.
 */
export default function useTrainDriver(train: TrainStatus): TrainDriver {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const speed = useCoalescedValue(sendSpeed)
  const report = (thrown: unknown) => setError(errorMessage(thrown))

  const command = (request: () => Promise<TrainStatus>) => {
    setError(null)
    setBusy(true)
    applyTrainResponse(request())
      .catch(report)
      .finally(() => setBusy(false))
  }

  const drive = (request: TrainDrive) => {
    setError(null)
    applyTrainResponse(gateway.driveTrain(request)).catch(report)
  }

  return {
    speed: speed.draft ?? train.speed,
    error,
    busy,
    setSpeed: (value) => {
      setError(null)
      speed.set(clampSpeed(value)).catch(report)
    },
    startDrag: speed.startDrag,
    endDrag: speed.endDrag,
    setFunction: (number, on) => drive({ functions: { [number]: on } }),
    setDirection: (direction) => drive({ direction }),
    start: () => command(gateway.startTrain),
    finish: () => command(gateway.finishTrain),
    stop: () => {
      speed.cancel()
      command(gateway.stopTrain)
    },
  }
}
