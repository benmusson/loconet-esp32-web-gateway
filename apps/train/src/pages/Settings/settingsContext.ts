/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useOutletContext } from 'react-router'

import type { SettingsProblem } from '../../features/settings/utils/settingsProblems'
import type { ConfigErrors } from '../../utils/validateConfig'

/** What the settings layout gives each settings page: the train settings, saved as they change. */
export interface SettingsContext {
  draft: TrainConfig
  saved: TrainConfig
  errors: ConfigErrors
  problems: SettingsProblem[]
  onChange: (config: TrainConfig) => void
  onRestored: () => void
}

/** The train settings being edited and what to do with them, from the settings layout. */
export function useSettingsContext(): SettingsContext {
  return useOutletContext<SettingsContext>()
}
