/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'
import type { LearnedSpot } from '../../features/setup/utils/learnSpots'
import type { FormErrors } from '../../utils/formErrors'

export interface SetupStepProps {
  config: TrainConfig
  errors: FormErrors
  learned: LearnedSpot[]
  onChange: (config: TrainConfig) => void
  onLearned: (learned: LearnedSpot[]) => void
}
