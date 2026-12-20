import { Button, Slider, ToggleGroup, useAsyncAction } from '@esp32-web/ui'
import type { Direction, TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import { useEffect, useRef, useState } from 'react'

import useManualSpeed from '../../hooks/useManualSpeed'
import { driveTrain } from '../../store'
import speedWords from '../../utils/speedWords'
import './driveByHand.css'

export interface DriveByHandProps {
  train: TrainStatus
  config: TrainConfig
}

const STEP = 5

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'forward', label: 'Forward' },
  { value: 'reverse', label: 'Backward' },
]

function timetableRunning(train: TrainStatus): boolean {
  return (
    train.mode === 'timetable' &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
  )
}

/**
 * Driving by hand: a big throttle with Slower, Stop and Faster and a choice of direction, folded
 * away until opened. While the timetable runs the controls wait for "Take over", so nobody stops
 * it by accident. It opens by
 * itself while someone drives and closes on a tap outside.
 */
export default function DriveByHand({ train, config }: DriveByHandProps) {
  const manual = useManualSpeed(config.speed_limit)
  const [open, setOpen] = useState(false)
  const [takenOver, setTakenOver] = useState(false)
  const [interrupted, setInterrupted] = useState(false)
  const wasRunning = useRef(timetableRunning(train))
  const panel = useRef<HTMLDetailsElement>(null)
  const driving = train.mode === 'manual' && train.speed > 0
  const locked = timetableRunning(train) && !takenOver
  const speed = manual.speed ?? train.speed
  const limit = Math.max(1, config.speed_limit)
  const words = speedWords(speed, limit)
  const turn = useAsyncAction()

  useEffect(() => {
    if (!timetableRunning(train)) setTakenOver(false)
    if (train.mode === 'timetable') setInterrupted(false)
    else if (wasRunning.current && train.speed > 0) setInterrupted(true)
    wasRunning.current = timetableRunning(train)
  }, [train])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', closeOutside)
    return () => {
      window.removeEventListener('pointerdown', closeOutside)
    }
  }, [open])

  return (
    <details
      ref={panel}
      className="drive"
      open={open || driving}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span>Drive by hand</span>
        {interrupted && train.mode === 'manual' && (
          <span className="drive-badge">Timetable paused</span>
        )}
      </summary>
      <div className="drive-body" data-locked={locked || undefined}>
        <p className="drive-note">
          {locked
            ? 'The timetable is running. Take over to drive the train yourself.'
            : interrupted
              ? 'The timetable is paused while you drive. Start the trains to carry on.'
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
          disabled={locked || turn.busy || speed > 0}
          onValueChange={(direction) =>
            turn.run(() => driveTrain({ direction }))
          }
        />
        {speed > 0 && !locked && (
          <p className="drive-note">Stop the train to change direction.</p>
        )}
        <ErrorText error={manual.error ?? turn.error} />
      </div>
    </details>
  )
}
