/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

import speedWords from '../../utils/speedWords'
import trainWhereabouts from '../../utils/trainWhereabouts'
import './driveReadout.css'

export interface DriveReadoutProps {
  train: TrainStatus
  config: TrainConfig
  speed: number
  paused: boolean
}

/**
 * The driver's plaque over the map: how fast the train goes in a word, where it is, and that
 * the timetable is paused while someone drives.
 */
export default function DriveReadout({
  train,
  config,
  speed,
  paused,
}: DriveReadoutProps) {
  const words = speedWords(speed, config.train.speed_limit)
  return (
    <div className="drive-readout" aria-live="polite">
      <span className="drive-readout-speed">{words.word}</span>
      <span className="drive-readout-where">
        {trainWhereabouts(train, config)}
        {speed > 0 && ` · ${words.percent}%`}
      </span>
      {paused && <span className="drive-readout-badge">Timetable paused</span>}
    </div>
  )
}
