import { Button, Slider, useAsyncAction } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import { useEffect, useRef, useState } from 'react'

import useManualSpeed from '../../hooks/useManualSpeed'
import { startShow } from '../../store'
import speedWords from '../../utils/speedWords'
import './driveByHand.css'

export interface DriveByHandProps {
  train: TrainStatus
  config: TrainConfig
}

const STEP = 5

function showRunning(train: TrainStatus): boolean {
  return (
    train.mode === 'attract' &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
  )
}

/**
 * Driving by hand: a big throttle with Slower, Stop and Faster, folded away until opened. During
 * the show the controls wait for "Take over", so nobody stops the show by accident. It opens by
 * itself while someone drives, closes on Escape or a tap outside, and offers the way back.
 */
export default function DriveByHand({ train, config }: DriveByHandProps) {
  const manual = useManualSpeed(config.speed_limit)
  const back = useAsyncAction()
  const [open, setOpen] = useState(false)
  const [takenOver, setTakenOver] = useState(false)
  const panel = useRef<HTMLDetailsElement>(null)
  const driving = train.mode === 'manual' && train.speed > 0
  const locked = showRunning(train) && !takenOver
  const speed = manual.speed ?? train.speed
  const limit = Math.max(1, config.speed_limit)
  const words = speedWords(speed, limit)

  useEffect(() => {
    if (!showRunning(train)) setTakenOver(false)
  }, [train])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const closeOutside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    window.addEventListener('pointerdown', closeOutside)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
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
        {train.mode === 'manual' && (
          <span className="drive-badge">Show paused</span>
        )}
      </summary>
      <div className="drive-body" data-locked={locked || undefined}>
        <p className="drive-note">
          {locked
            ? 'The show is running. Take over to drive the train yourself.'
            : train.mode === 'manual'
              ? 'The show is paused while you drive.'
              : 'Driving by hand pauses the show.'}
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
        {train.mode === 'manual' && (
          <Button
            size="lg"
            variant="primary"
            icon="sparkles"
            block
            disabled={back.busy}
            onClick={() => back.run(startShow)}
          >
            Back to the show
          </Button>
        )}
        <ErrorText error={manual.error ?? back.error} />
      </div>
    </details>
  )
}
