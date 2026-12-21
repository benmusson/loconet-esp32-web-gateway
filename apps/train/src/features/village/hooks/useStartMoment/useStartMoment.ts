/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'
import { useEffect, useRef, useState } from 'react'

import isTimetableRunning from '../../../../utils/isTimetableRunning'

const MOMENT_MS = 3_500

/**
 * True for a few seconds after the trains start, for a little celebration on the map.
 * @param train The train status.
 */
export default function useStartMoment(train: TrainStatus): boolean {
  const running = isTimetableRunning(train)
  const before = useRef(running)
  const [moment, setMoment] = useState(false)

  useEffect(() => {
    const started = running && !before.current
    before.current = running
    if (!started) return
    setMoment(true)
    const timer = setTimeout(() => setMoment(false), MOMENT_MS)
    return () => clearTimeout(timer)
  }, [running])

  return moment
}
