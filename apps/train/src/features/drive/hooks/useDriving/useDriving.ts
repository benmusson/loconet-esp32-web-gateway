/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  Direction,
  TrainConfig,
  TrainStatus,
} from '@loconet-web-gateway/api'
import { useMutation } from '@tanstack/react-query'

import useTrain from '../../../../hooks/useTrain'
import useTrainCommand from '../../../../hooks/useTrainCommand'
import { driveTrain } from '../../../../store'
import isPowered from '../../../../utils/isPowered'
import isTimetableRunning from '../../../../utils/isTimetableRunning'
import useDriveLock from '../useDriveLock'
import useManualSpeed from '../useManualSpeed'

/**
 * Everything the driving controls need: the speed to show, whether they wait for "Take over" or
 * for the track power, and the ways to change speed and direction, stop, take over and power on.
 * Stopping while the timetable runs stops the timetable, as Stop does on the home screen.
 * @param train The train status.
 * @param config The train settings.
 */
export default function useDriving(train: TrainStatus, config: TrainConfig) {
  const limit = Math.max(1, config.train.speed_limit)
  const manual = useManualSpeed(config.train.speed_limit)
  const lock = useDriveLock(train)
  const command = useTrainCommand()
  const powered = useTrain((state) => isPowered(state.power.state))
  const turn = useMutation({
    mutationFn: (direction: Direction) => driveTrain({ direction }),
  })
  const speed = manual.speed ?? train.speed
  const running = isTimetableRunning(train)

  return {
    speed,
    limit,
    locked: lock.locked,
    paused: lock.interrupted,
    powered,
    turning: turn.isPending,
    canStop: speed > 0 || running,
    error: manual.error ?? turn.error ?? command.error,
    setSpeed: manual.setSpeed,
    startDrag: manual.startDrag,
    endDrag: manual.endDrag,
    takeOver: lock.takeOver,
    turn: turn.mutate,
    powerOn: () => command.mutate('power'),
    stop: () => (lock.locked ? command.mutate('stop') : manual.setSpeed(0)),
  }
}

/** The driving controls' state and actions, from `useDriving`. */
export type Driving = ReturnType<typeof useDriving>
