/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'
import { ErrorText, SPEED_MAX } from '@loconet-web-gateway/common'
import { Button } from '@loconet-web-gateway/ui'
import DirectionToggle from '../../components/DirectionToggle'
import FunctionGrid from '../../components/FunctionGrid'
import SpeedSlider from '../../components/SpeedSlider'
import useLiveThrottle from '../../features/throttles/hooks/useLiveThrottle'
import useThrottleDriver from '../../features/throttles/hooks/useThrottleDriver'
import useTrainFunctionNames from '../../features/throttles/hooks/useTrainFunctionNames'
import functionChange from '../../utils/functionChange'
import SpeedGauge from './SpeedGauge'

/**
 * Speed, direction, stop and function controls for a loco the gateway drives.
 */
export default function DriveControls({
  throttle: stored,
}: {
  throttle: Throttle
}) {
  const throttle = useLiveThrottle(stored)
  const driver = useThrottleDriver(throttle)
  const stopped = throttle.emergency_stop && driver.speed === 0
  const names = useTrainFunctionNames(throttle.address)

  return (
    <div className="drive-layout">
      <div className="drive-main">
        <SpeedGauge
          address={throttle.address}
          speed={driver.speed}
          direction={throttle.direction}
          stopped={stopped}
          onSpeed={driver.setSpeed}
        />
        <div className="speed-row">
          <Button
            size="lg"
            icon="minus"
            aria-label="Slower"
            onClick={() => driver.setSpeed(driver.speed - 1)}
          />
          <SpeedSlider
            driver={driver}
            limit={SPEED_MAX}
            aria-label={`Speed of loco ${throttle.address}`}
          />
          <Button
            size="lg"
            icon="plus"
            aria-label="Faster"
            onClick={() => driver.setSpeed(driver.speed + 1)}
          />
        </div>
        <DirectionToggle
          size="lg"
          aria-label="Direction"
          value={throttle.direction}
          onValueChange={(direction) => driver.drive({ direction })}
        />
        <div className="drive-buttons">
          <Button
            size="lg"
            icon="square"
            className="button-stop"
            onClick={() => driver.setSpeed(0)}
          >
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
      </div>
      <FunctionGrid
        functions={throttle.functions}
        label={`Functions of loco ${throttle.address}`}
        names={names}
        onToggle={(number, on) => driver.drive(functionChange(number, on))}
      />
      <ErrorText error={driver.error} />
    </div>
  )
}
