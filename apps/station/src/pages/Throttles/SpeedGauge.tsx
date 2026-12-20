import type { Direction } from '@loconet-gateway/api'
import { SPEED_MAX, speedPercent } from '@loconet-gateway/common'

const ARC = 'M16.7 85 A50 50 0 1 1 103.3 85'

export interface SpeedGaugeProps {
  speed: number
  direction: Direction
  stopped: boolean
}

/**
 * The speed as a dial with the number in the middle, or the emergency stop.
 */
export default function SpeedGauge({
  speed,
  direction,
  stopped,
}: SpeedGaugeProps) {
  const fill = (speed / SPEED_MAX) * 100
  return (
    <div className="speed-gauge" data-stopped={stopped || undefined}>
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
      <div className="speed-gauge-text" aria-live="polite">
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
      </div>
    </div>
  )
}
