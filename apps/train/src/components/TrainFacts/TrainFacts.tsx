import { Icon } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { formatDuration } from '@loconet-gateway/common'

import lapTimeText from '../../utils/lapTimeText'
import showTimesText from '../../utils/showTimesText'
import './trainFacts.css'

export interface TrainFactsProps {
  train: TrainStatus
  config: TrainConfig
}

/**
 * Laps, the last lap's time, running time and the daily show times, in small print.
 */
export default function TrainFacts({ train, config }: TrainFactsProps) {
  const laps = `${train.laps} ${train.laps === 1 ? 'lap' : 'laps'}`
  const running =
    train.running_ms > 0 ? `running ${formatDuration(train.running_ms)}` : null
  const facts = [laps, lapTimeText(train.last_lap_ms), running].filter(Boolean)
  return (
    <p className="train-facts">
      <span>{facts.join(' · ')}</span>
      <span>
        <Icon name="calendar" size={14} />
        {showTimesText(config.schedule)}
      </span>
    </p>
  )
}
