import type { TrainStatus } from '@loconet-gateway/api'
import { formatDuration } from '@loconet-gateway/common'

/**
 * Laps, running time and the gateway's clock, in small print.
 */
export default function TrainStats({ train }: { train: TrainStatus }) {
  const parts = [
    `${train.laps} ${train.laps === 1 ? 'lap' : 'laps'}`,
    `running ${formatDuration(train.running_ms)}`,
    train.time ? `clock ${train.time}` : null,
  ]
  return <p className="muted">{parts.filter(Boolean).join(' · ')}</p>
}
