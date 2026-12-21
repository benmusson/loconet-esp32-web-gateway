/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Direction,
  TrainConfig,
  TrainStatus,
} from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, Slider, ToggleGroup } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import { driveTrain } from '../../../../store'
import isTimetableRunning from '../../../../utils/isTimetableRunning'
import useManualSpeed from '../../hooks/useManualSpeed'
import speedWords from '../../utils/speedWords'
import './driveByHand.css'

export interface DriveByHandProps {
  train: TrainStatus
  config: TrainConfig
  folded?: boolean
}

const STEP = 5

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'forward', label: 'Forward' },
  { value: 'reverse', label: 'Backward' },
]

/**
 * Driving by hand: a big throttle with Slower, Stop and Faster and a choice of direction. While
 * the timetable runs the controls wait for "Take over", so nobody stops it by accident. When
 * `folded` it stays closed until opened, opens by itself while someone drives and closes on a tap
 * outside.
 */
export default function DriveByHand({
  train,
  config,
  folded = true,
}: DriveByHandProps) {
  const manual = useManualSpeed(config.train.speed_limit)
  const [open, setOpen] = useState(false)
  const [takenOver, setTakenOver] = useState(false)
  const [interrupted, setInterrupted] = useState(false)
  const wasRunning = useRef(isTimetableRunning(train))
  const panel = useRef<HTMLDetailsElement>(null)
  const driving = train.mode === 'manual' && train.speed > 0
  const locked = isTimetableRunning(train) && !takenOver
  const speed = manual.speed ?? train.speed
  const limit = Math.max(1, config.train.speed_limit)
  const words = speedWords(speed, limit)
  const turn = useMutation({
    mutationFn: (direction: Direction) => driveTrain({ direction }),
  })

  useEffect(() => {
    if (!isTimetableRunning(train)) setTakenOver(false)
    if (train.mode === 'timetable') setInterrupted(false)
    else if (wasRunning.current && train.speed > 0) setInterrupted(true)
    wasRunning.current = isTimetableRunning(train)
  }, [train])

  useEffect(() => {
    if (!open || !folded) return
    const closeOutside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', closeOutside)
    return () => {
      window.removeEventListener('pointerdown', closeOutside)
    }
  }, [open, folded])

  const badge = interrupted && train.mode === 'manual' && (
    <span className="drive-badge">Timetable paused</span>
  )
  const controls = (
    <div className="drive-body" data-locked={locked || undefined}>
      <p className="drive-note">
        {locked
          ? 'The timetable is running. Take over to drive the train yourself.'
          : interrupted
            ? 'The timetable is paused while you drive. Start the train to carry on.'
            : 'Driving by hand pauses the timetable.'}
      </p>
      {locked ? (
        <Button size="lg" block onClick={() => setTakenOver(true)}>
          Take over
        </Button>
      ) : null}
      <div className="drive-readout" aria-live="polite">
        <span className="drive-speed">{words.word}</span>
        <span className="drive-unit">
          {speed === 0 ? '' : `${words.percent}% of top speed`}
        </span>
      </div>
      <Slider
        className="drive-lever"
        size="lg"
        min={0}
        max={limit}
        value={Math.min(speed, limit)}
        disabled={locked}
        aria-label="Train speed"
        aria-valuetext={
          speed === 0 ? 'Stopped' : `${words.word}, ${words.percent} percent`
        }
        onValueChange={manual.setSpeed}
        onDragStart={manual.startDrag}
        onDragEnd={manual.endDrag}
      />
      <div className="drive-buttons">
        <Button
          size="lg"
          icon="minus"
          disabled={locked || speed === 0}
          onClick={() => manual.setSpeed(speed - STEP)}
        >
          Slower
        </Button>
        <Button
          size="lg"
          icon="square"
          disabled={locked || speed === 0}
          onClick={() => manual.setSpeed(0)}
        >
          Stop
        </Button>
        <Button
          size="lg"
          icon="plus"
          disabled={locked || speed >= limit}
          onClick={() => manual.setSpeed(speed + STEP)}
        >
          Faster
        </Button>
      </div>
      <ToggleGroup
        aria-label="Direction"
        value={train.direction}
        items={DIRECTIONS}
        disabled={locked || turn.isPending || speed > 0}
        onValueChange={(direction) => turn.mutate(direction)}
      />
      {speed > 0 && !locked && (
        <p className="drive-note">Stop the train to change direction.</p>
      )}
      <ErrorText error={manual.error ?? turn.error} />
    </div>
  )

  if (!folded) {
    return (
      <section className="drive" aria-labelledby="drive-title">
        <h2 id="drive-title" className="drive-title">
          Drive by hand
          {badge}
        </h2>
        {controls}
      </section>
    )
  }

  return (
    <details
      ref={panel}
      className="drive"
      open={open || driving}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span>Drive by hand</span>
        {badge}
      </summary>
      {controls}
    </details>
  )
}
