import { Button, Slider } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText } from '@loconet-gateway/common'
import useManualSpeed from '../../hooks/useManualSpeed'
import './driveByHand.css'

export interface DriveByHandProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * A speed slider for driving the train by hand, folded away until opened.
 */
export default function DriveByHand({ train, config }: DriveByHandProps) {
  const manual = useManualSpeed(config.speed_limit)
  const speed = manual.speed ?? train.speed

  return (
    <details className="drive-by-hand">
      <summary>Drive by hand</summary>
      <div className="drive-by-hand-body">
        <p className="muted">
          Driving by hand pauses the show. Press Start show to go back.
        </p>
        <div className="drive-by-hand-speed">
          <span>Speed</span>
          <strong>{speed}</strong>
        </div>
        <Slider
          size="lg"
          min={0}
          max={config.speed_limit}
          value={Math.min(speed, config.speed_limit)}
          aria-label="Train speed"
          onValueChange={manual.setSpeed}
          onDragStart={manual.startDrag}
          onDragEnd={manual.endDrag}
        />
        <Button size="lg" icon="square" onClick={() => manual.setSpeed(0)}>
          Stop by hand
        </Button>
        <ErrorText error={manual.error} />
      </div>
    </details>
  )
}
