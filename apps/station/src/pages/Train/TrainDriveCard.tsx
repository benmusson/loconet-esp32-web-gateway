/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { ErrorText, trainButtons } from '@loconet-web-gateway/common'
import { Button, Card, Slider } from '@loconet-web-gateway/ui'

import DirectionToggle from '../../components/DirectionToggle'
import FunctionGrid from '../../components/FunctionGrid'
import useTrainDriver from '../../features/train/hooks/useTrainDriver'
import { SPEED_MAX } from '../../utils/clampSpeed'
import TrainFunctionButton from './TrainFunctionButton'

export interface TrainDriveCardProps {
  train: TrainStatus
  config: TrainConfig | null
}

/**
 * The train's raw controls: speed and direction, which end the timetable, and its functions.
 */
export default function TrainDriveCard({ train, config }: TrainDriveCardProps) {
  const driver = useTrainDriver(train)
  const buttons = config ? trainButtons(config) : []
  const limit = config?.train.speed_limit ?? SPEED_MAX

  return (
    <Card
      title="Drive by hand"
      description="A speed or direction ends the timetable. Functions leave it running."
    >
      <div className="train-speed">
        <span className="train-speed-value">{driver.speed}</span>
        <span className="muted">of {limit}</span>
        <Button
          size="sm"
          icon="square"
          className="train-speed-stop"
          onClick={() => driver.setSpeed(0)}
        >
          Speed 0
        </Button>
      </div>
      <Slider
        size="lg"
        min={0}
        max={limit}
        value={Math.min(driver.speed, limit)}
        aria-label="Train speed"
        aria-valuetext={`${driver.speed} of ${limit}`}
        onValueChange={driver.setSpeed}
        onDragStart={driver.startDrag}
        onDragEnd={driver.endDrag}
      />
      <DirectionToggle
        aria-label="Train direction"
        value={train.direction}
        onValueChange={driver.setDirection}
      />
      {buttons.length > 0 && (
        <div className="train-buttons">
          {buttons.map((button) => (
            <TrainFunctionButton
              key={button.number}
              button={button}
              on={train.functions[button.number] ?? false}
              onChange={(on) => driver.setFunction(button.number, on)}
            />
          ))}
        </div>
      )}
      <FunctionGrid
        functions={train.functions}
        label="Train functions"
        hidden={new Set(buttons.map((button) => button.number))}
        onToggle={driver.setFunction}
      />
      <ErrorText error={driver.error} />
    </Card>
  )
}
