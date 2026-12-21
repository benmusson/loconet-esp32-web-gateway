/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import type { LearnedSpot } from '../../features/setup/utils/learnSpots'
import type { ConfigErrors } from '../../utils/validateConfig'

export interface SetupStepProps {
  config: TrainConfig
  errors: ConfigErrors
  learned: LearnedSpot[]
  onChange: (config: TrainConfig) => void
  onLearned: (learned: LearnedSpot[]) => void
}
