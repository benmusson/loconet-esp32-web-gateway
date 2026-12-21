/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'
import { formatDuration } from '@loconet-web-gateway/common'

import tripsText from '../../utils/tripsText'
import './trainFacts.css'

/**
 * The trips run so far and, while the train runs, how long it has been running, in small print.
 */
export default function TrainFacts({ train }: { train: TrainStatus }) {
  const running =
    train.running_ms > 0 &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
      ? `running ${formatDuration(train.running_ms)}`
      : null
  const facts = [tripsText(train.trips), running].filter(Boolean)
  return <p className="train-facts">{facts.join(' · ')}</p>
}
