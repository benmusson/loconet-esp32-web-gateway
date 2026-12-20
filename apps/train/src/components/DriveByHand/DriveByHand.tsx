import { Button, Slider, useAsyncAction } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import { useState } from 'react'

import useManualSpeed from '../../hooks/useManualSpeed'
import { startShow } from '../../store'
import './driveByHand.css'

export interface DriveByHandProps {
  train: TrainStatus
  config: TrainConfig
}

const STEP = 5

/**
 * Driving by hand: a big throttle with Slower and Faster, folded away until opened. Opens by
 * itself while someone drives, and offers the way back to the show.
 */
export default function DriveByHand({ train, config }: DriveByHandProps) {
  const manual = useManualSpeed(config.speed_limit)
  const back = useAsyncAction()
  const [open, setOpen] = useState(false)
  const driving = train.mode === 'manual' && train.speed > 0
  const speed = manual.speed ?? train.speed
  const limit = Math.max(1, config.speed_limit)
  const percent = Math.round((Math.min(speed, limit) / limit) * 100)

  return (
    <details
      className="drive"
      open={open || driving}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span>Drive by hand</span>
        {driving && <span className="drive-badge">Show paused</span>}
      </summary>
      <div className="drive-body">
        <p className="drive-note">
          {driving
            ? 'The show is paused while you drive.'
            : 'Driving by hand pauses the show.'}
        </p>
        <div className="drive-readout" aria-live="polite">
          <span className="drive-speed">{speed}</span>
          <span className="drive-unit">
            {speed === 0 ? 'stopped' : `${percent}% of top speed`}
          </span>
        </div>
        <Slider
          className="drive-lever"
          size="lg"
          min={0}
          max={limit}
          value={Math.min(speed, limit)}
          aria-label="Train speed"
          aria-valuetext={speed === 0 ? 'Stopped' : `${percent} percent`}
          onValueChange={manual.setSpeed}
          onDragStart={manual.startDrag}
          onDragEnd={manual.endDrag}
        />
        <div className="drive-buttons">
          <Button
            size="lg"
            icon="minus"
            disabled={speed === 0}
            onClick={() => manual.setSpeed(speed - STEP)}
          >
            Slower
          </Button>
          <Button
            size="lg"
            icon="square"
            disabled={speed === 0}
            onClick={() => manual.setSpeed(0)}
          >
            Stop
          </Button>
          <Button
            size="lg"
            icon="plus"
            disabled={speed >= limit}
            onClick={() => manual.setSpeed(speed + STEP)}
          >
            Faster
          </Button>
        </div>
        {driving && (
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
