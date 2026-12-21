/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useAsyncAction } from '@loconet-web-gateway/ui'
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
  const { busy, error, run } = useAsyncAction()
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
    if (done) run(() => driveTrain({ speed: 0 }))
  }, [done, run])

  const start = () =>
    run(async () => {
      setStopped(false)
      setStartedAt(gatewayClock())
      await driveLap(config)
    })

  const stop = () =>
    run(async () => {
      await driveTrain({ speed: 0 })
      setStopped(true)
    })

  return {
    progress,
    started,
    running,
    done,
    silent,
    status,
    busy,
    error,
    start,
    stop,
  }
}

export type TestLap = ReturnType<typeof useTestLap>
