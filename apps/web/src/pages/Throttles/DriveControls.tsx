import { Button, Slider, ToggleGroup } from '@esp32-web/ui'
import type { Throttle } from '@loconet-gateway/api'

import ErrorText from '../../components/ErrorText'
import useThrottleDriver from '../../hooks/useThrottleDriver'
import { SPEED_MAX } from '../../utils/clampSpeed'
import speedPercent from '../../utils/speedPercent'
import FunctionButtons from './FunctionButtons'

/**
 * Speed, direction, stop and function controls for a loco the gateway drives.
 */
export default function DriveControls({ throttle }: { throttle: Throttle }) {
  const driver = useThrottleDriver(throttle)
  const stopped = throttle.emergency_stop && driver.speed === 0

  return (
    <>
      <div className="speed-readout" aria-live="polite">
        {stopped ? (
          <span className="speed-stopped">Emergency stop</span>
        ) : (
          <span className="speed-value">
            {driver.speed}
            <span className="speed-unit">
              of {SPEED_MAX} · {speedPercent(driver.speed)}%
            </span>
          </span>
        )}
        <span className="speed-direction">{throttle.direction}</span>
      </div>

      <div className="speed-row">
        <Button
          size="lg"
          icon="minus"
          aria-label="Slower"
          onClick={() => driver.setSpeed(driver.speed - 1)}
        />
        <Slider
          size="lg"
          min={0}
          max={SPEED_MAX}
          value={driver.speed}
          aria-label={`Speed of loco ${throttle.address}`}
          aria-valuetext={`${driver.speed} of ${SPEED_MAX}`}
          onValueChange={driver.setSpeed}
          onDragStart={driver.startDrag}
          onDragEnd={driver.endDrag}
        />
        <Button
          size="lg"
          icon="plus"
          aria-label="Faster"
          onClick={() => driver.setSpeed(driver.speed + 1)}
        />
      </div>

      <div className="drive-buttons">
        <ToggleGroup
          block
          size="lg"
          aria-label="Direction"
          value={throttle.direction}
          onValueChange={(direction) => driver.drive({ direction })}
          items={[
            { value: 'reverse', label: 'Reverse', icon: 'arrowLeft' },
            { value: 'forward', label: 'Forward', iconEnd: 'arrowRight' },
          ]}
        />
        <Button size="lg" icon="square" onClick={() => driver.setSpeed(0)}>
          Stop
        </Button>
        <Button
          size="lg"
          variant="danger"
          icon="octagonX"
          onClick={driver.emergencyStop}
        >
          E-stop
        </Button>
      </div>

      <FunctionButtons
        functions={throttle.functions}
        onChange={(functions) => driver.drive({ functions })}
      />
      <ErrorText error={driver.error} />
    </>
  )
}
