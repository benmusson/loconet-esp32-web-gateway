/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  Direction,
  TrainDrive,
  TrainStatus,
} from '@loconet-web-gateway/api'
import {
  gateway,
  type TrainCommand,
  trainCommands,
  useCoalescedSpeed,
} from '@loconet-web-gateway/common'
import { errorMessage } from '@loconet-web-gateway/ui'
import {
  useIsMutating,
  useMutation,
  useMutationState,
} from '@tanstack/react-query'
import { useCallback } from 'react'

import { applyTrainResponse } from '../../../../store'

export interface TrainDriver {
  speed: number
  commandError: string | null
  driveError: string | null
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

const COMMAND_KEY = ['train', 'command']
const DRIVE_KEY = ['train', 'drive']

function useLatestError(mutationKey: string[]): string | null {
  const error = useMutationState({
    filters: { mutationKey },
    select: (mutation) => mutation.state.error,
  }).at(-1)
  return error ? errorMessage(error) : null
}

const ignore = () => {}

/**
 * Drive the Christmas Train through its own endpoints. Speed changes are coalesced like a
 * throttle's, and every response updates the store. Every card driving the train shares the
 * busy state of its commands, the error of the latest command, and that of the latest drive.
 * @param train The train as the store has it.
 */
export default function useTrainDriver(train: TrainStatus): TrainDriver {
  const command = useMutation({
    mutationKey: COMMAND_KEY,
    mutationFn: (name: TrainCommand) =>
      applyTrainResponse(trainCommands[name]()),
  })
  const drive = useMutation({
    mutationKey: DRIVE_KEY,
    mutationFn: (request: TrainDrive) =>
      applyTrainResponse(gateway.driveTrain(request)),
  })
  const sendSpeed = drive.mutateAsync
  const speed = useCoalescedSpeed(
    useCallback((value: number) => sendSpeed({ speed: value }), [sendSpeed])
  )
  const busy = useIsMutating({ mutationKey: COMMAND_KEY }) > 0
  const commandError = useLatestError(COMMAND_KEY)
  const driveError = useLatestError(DRIVE_KEY)

  return {
    speed: speed.draft ?? train.speed,
    commandError,
    driveError,
    busy,
    setSpeed: (value) => {
      speed.setSpeed(value).catch(ignore)
    },
    startDrag: speed.startDrag,
    endDrag: speed.endDrag,
    setFunction: (number, on) => drive.mutate({ functions: { [number]: on } }),
    setDirection: (direction) => drive.mutate({ direction }),
    start: () => command.mutate('start'),
    finish: () => command.mutate('finish'),
    stop: () => {
      speed.cancel()
      command.mutate('stop')
    },
  }
}
