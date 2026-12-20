import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { useEffect, useRef, useState } from 'react'

import isParked from '../../utils/isParked'

const MOMENT_MS = 5_000

/**
 * True for a few seconds after the train parks at the end of the show, to say goodnight.
 * @param train The train status.
 * @param config The train configuration, for which zones are stations.
 */
export default function useTuckedIn(
  train: TrainStatus,
  config: TrainConfig
): boolean {
  const parked = isParked(train, config)
  const keptGoing = !train.finishing && train.state === 'running'
  const finishing = useRef(train.finishing)
  const [moment, setMoment] = useState(false)

  useEffect(() => {
    if (train.finishing) finishing.current = true
    else if (keptGoing) finishing.current = false
    if (!parked) return
    const finished = finishing.current
    finishing.current = false
    if (!finished) return
    setMoment(true)
    const timer = setTimeout(() => setMoment(false), MOMENT_MS)
    return () => clearTimeout(timer)
  }, [parked, keptGoing, train.finishing])

  return moment
}
