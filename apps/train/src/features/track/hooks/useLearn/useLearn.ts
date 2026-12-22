/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainLearn } from '@loconet-web-gateway/api'
import { trainLearnQuery } from '@loconet-web-gateway/common'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { learnTrack, stopTrain } from '../../../../store'

/** Learning the track from here: how it stands, and starting and stopping it. */
export interface Learn {
  learn: TrainLearn | null
  busy: boolean
  error: Error | null
  start: () => void
  stop: () => void
}

const POLL_MS = 1_000

const running = (learn: TrainLearn | undefined) =>
  learn?.state === 'warming' || learn?.state === 'measuring'

/**
 * Learning the track: started from here, followed every second while the train runs its two laps, and stopped at
 * once when asked. Nothing shows until it is started from here.
 */
export default function useLearn(): Learn {
  const [started, setStarted] = useState(false)
  const query = useQuery({
    ...trainLearnQuery,
    enabled: started,
    refetchInterval: ({ state }) => (running(state.data) ? POLL_MS : false),
  })
  const start = useMutation({
    mutationFn: learnTrack,
    onSuccess: () => setStarted(true),
  })
  const stop = useMutation({ mutationFn: stopTrain })
  return {
    learn: started ? (query.data ?? null) : null,
    busy: start.isPending || stop.isPending,
    error: start.error ?? stop.error,
    start: () => start.mutate(),
    stop: () => stop.mutate(undefined, { onSuccess: () => query.refetch() }),
  }
}
