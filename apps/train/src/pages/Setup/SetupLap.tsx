/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, List, StatusRow } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import CheckMark from '../../components/CheckMark'
import StopButton from '../../components/StopButton'
import learnedLapComplete from '../../features/setup/utils/learnedLapComplete'
import learnSpots from '../../features/setup/utils/learnSpots'
import useTrain from '../../hooks/useTrain'
import { driveLap, driveTrain, gatewayClock, saveSettings } from '../../store'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 3: drive one lap and find the places in the order the train passes them, so nobody
 * has to type their track spot numbers.
 */
export default function SetupLap({
  config,
  learned,
  onLearned,
}: SetupStepProps) {
  const seen = useTrain((state) => state.spotsSeen)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const drive = useMutation({
    mutationFn: async (lap: boolean) => {
      if (!lap) return driveTrain({ speed: 0 })
      await saveSettings(config)
      await driveLap(config)
    },
  })
  const { mutate } = drive
  const driving = startedAt !== null && !finished

  useEffect(() => {
    if (!driving || startedAt === null) return
    const next = learnSpots(seen, startedAt)
    if (next.length !== learned.length) onLearned(next)
    if (learnedLapComplete(next, seen)) {
      setFinished(true)
      mutate(false)
    }
  }, [driving, startedAt, seen, learned, onLearned, mutate])

  const start = () => {
    onLearned([])
    setFinished(false)
    setStartedAt(gatewayClock())
    mutate(true, { onError: () => setStartedAt(null) })
  }

  const stop = () => mutate(false, { onSuccess: () => setFinished(true) })

  const found = finished && learned.length > 1

  return (
    <>
      <p className="setup-lead">
        The train drives forward once round the loop. Each place where the
        layout sees the train is added below as the train passes it.
      </p>
      {(learned.length > 0 || driving) && (
        <List
          header={found ? `Found ${learned.length} places` : undefined}
          footer={
            found
              ? 'The train has stopped. Continue to name them and pick the stations.'
              : undefined
          }
        >
          {learned.map((spot, index) => (
            <StatusRow
              key={spot.address}
              leading={<CheckMark done number={index + 1} />}
              label={`Place ${index + 1}`}
            />
          ))}
          {driving && (
            <StatusRow
              leading={<span className="setup-waiting" aria-hidden />}
              label={
                <span className="setup-muted">Watching for the next place</span>
              }
            />
          )}
        </List>
      )}
      <div className="setup-actions">
        <Button
          variant="primary"
          size="lg"
          icon="play"
          disabled={drive.isPending || driving}
          onClick={start}
        >
          {startedAt === null ? 'Start the learning lap' : 'Learn it again'}
        </Button>
        <StopButton disabled={drive.isPending || !driving} onStop={stop} />
      </div>
      <ErrorText error={drive.error} />
    </>
  )
}
