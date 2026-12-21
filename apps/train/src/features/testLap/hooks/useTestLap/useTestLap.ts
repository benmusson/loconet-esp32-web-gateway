/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import useTrain from '../../../../hooks/useTrain'
import { driveLap, driveTrain, gatewayClock } from '../../../../store'
import lapProgress from '../../utils/lapProgress'
import missingZones from '../../utils/missingZones'
import testLapStatus from '../../utils/testLapStatus'

/**
 * A test lap: drives the train once round, forward at regular speed, ticks each place as the
 * layout sees the train there, and stops by itself once every place has answered. Places that
 * stay silent are named once the lap is stopped.
 * @param config The settings in use.
 */
export default function useTestLap(config: TrainConfig) {
  const sensors = useTrain((state) => state.sensors)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [stopped, setStopped] = useState(false)
  const drive = useMutation({
    mutationFn: (lap: boolean) =>
      lap ? driveLap(config) : driveTrain({ speed: 0 }),
  })
  const { mutate } = drive
  const progress =
    startedAt === null
      ? config.zones.map(() => false)
      : lapProgress(config.zones, sensors, startedAt)
  const answered = progress.filter(Boolean).length
  const total = config.zones.length
  const started = startedAt !== null
  const done = started && answered === total
  const running = started && !done && !stopped
  const silent = stopped && !done ? missingZones(config.zones, progress) : []
  const status = testLapStatus({
    started,
    running,
    answered,
    total,
    silent: silent.map((zone) => zone.name),
  })

  useEffect(() => {
    if (done) mutate(false)
  }, [done, mutate])

  const start = () => {
    setStopped(false)
    setStartedAt(gatewayClock())
    drive.mutate(true)
  }

  const stop = () => drive.mutate(false, { onSuccess: () => setStopped(true) })

  return {
    progress,
    started,
    running,
    done,
    silent,
    status,
    busy: drive.isPending,
    error: drive.error,
    start,
    stop,
  }
}

export type TestLap = ReturnType<typeof useTestLap>
