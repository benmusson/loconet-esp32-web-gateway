/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'
import { useEffect, useRef, useState } from 'react'

import isTimetableRunning from '../../../../utils/isTimetableRunning'

export interface DriveLock {
  locked: boolean
  interrupted: boolean
  takeOver: () => void
}

/**
 * Whether driving by hand waits for "Take over" because the timetable is running, so nobody
 * stops it by accident, and whether someone has paused the timetable by driving. Taking over
 * lasts until the timetable stops; the pause ends when the timetable runs the train again.
 * @param train The train status.
 */
export default function useDriveLock(train: TrainStatus): DriveLock {
  const [takenOver, setTakenOver] = useState(false)
  const [interrupted, setInterrupted] = useState(false)
  const wasRunning = useRef(isTimetableRunning(train))

  useEffect(() => {
    if (!isTimetableRunning(train)) setTakenOver(false)
    if (train.mode === 'timetable') setInterrupted(false)
    else if (wasRunning.current && train.speed > 0) setInterrupted(true)
    wasRunning.current = isTimetableRunning(train)
  }, [train])

  return {
    locked: isTimetableRunning(train) && !takenOver,
    interrupted: interrupted && train.mode === 'manual',
    takeOver: () => setTakenOver(true),
  }
}
