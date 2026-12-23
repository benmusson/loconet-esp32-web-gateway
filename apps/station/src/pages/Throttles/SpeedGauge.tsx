/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'
import { SPEED_MAX } from '@loconet-web-gateway/common'
import type { KeyboardEvent } from 'react'
import speedPercent from '../../features/throttles/utils/speedPercent'

const ARC = 'M16.7 85 A50 50 0 1 1 103.3 85'

export interface SpeedGaugeProps {
  address: number
  speed: number
  direction: Direction
  stopped: boolean
  onSpeed: (speed: number) => void
}

const STEPS: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 10,
  PageDown: -10,
}

/**
 * The speed as a dial with the number in the middle, or the emergency stop. Focused, the arrow
 * keys change the speed and Space stops the loco.
 */
export default function SpeedGauge({
  address,
  speed,
  direction,
  stopped,
  onSpeed,
}: SpeedGaugeProps) {
  const fill = (speed / SPEED_MAX) * 100
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === ' ') {
      event.preventDefault()
      onSpeed(0)
      return
    }
    const step = STEPS[event.key]
    if (step === undefined) return
    event.preventDefault()
    onSpeed(speed + step)
  }
  return (
    <button
      type="button"
      className="speed-gauge"
      data-stopped={stopped || undefined}
      aria-label={`Loco ${address} at speed ${speed}. Arrow keys change the speed, Space stops it.`}
      title="Arrow keys change the speed, Space stops"
      onKeyDown={onKeyDown}
    >
      <svg viewBox="0 0 120 96" aria-hidden>
        <path className="speed-gauge-track" d={ARC} pathLength={100} />
        <path
          className="speed-gauge-fill"
          d={ARC}
          pathLength={100}
          strokeDasharray={`${fill} 100`}
          opacity={speed > 0 ? 1 : 0}
        />
      </svg>
      <span className="speed-gauge-text" aria-live="polite">
        {stopped ? (
          <span className="speed-gauge-stop">E-stop</span>
        ) : (
          <>
            <span className="speed-gauge-value">{speed}</span>
            <span className="speed-gauge-unit">
              {speedPercent(speed)}% · {direction}
            </span>
          </>
        )}
      </span>
    </button>
  )
}
