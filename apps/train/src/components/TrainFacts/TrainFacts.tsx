import type { TrainStatus } from '@loconet-gateway/api'
import { formatDuration } from '@loconet-gateway/common'

import lapTimeText from '../../utils/lapTimeText'
import './trainFacts.css'

/**
 * Laps, the last lap's time and, while the show runs, the running time, in small print.
 */
export default function TrainFacts({ train }: { train: TrainStatus }) {
  const laps = `${train.laps} ${train.laps === 1 ? 'lap' : 'laps'}`
  const running =
    train.running_ms > 0 &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
      ? `running ${formatDuration(train.running_ms)}`
      : null
  const facts = [laps, lapTimeText(train.last_lap_ms), running].filter(Boolean)
  return <p className="train-facts">{facts.join(' · ')}</p>
}
