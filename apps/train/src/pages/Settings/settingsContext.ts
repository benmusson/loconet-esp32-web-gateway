/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useOutletContext } from 'react-router'

import type { SettingsProblem } from '../../features/settings/utils/settingsProblems'
import type { ConfigErrors } from '../../utils/validateConfig'

/** What the settings layout gives each settings page. */
export interface SettingsContext {
  draft: TrainConfig
  saved: TrainConfig
  dirty: boolean
  errors: ConfigErrors
  problems: SettingsProblem[]
  saving: boolean
  saveError: Error | null
  onChange: (config: TrainConfig) => void
  onRestored: (config: TrainConfig) => void
  onSave: () => void
}

/** The settings being edited and what to do with them, from the settings layout. */
export function useSettingsContext(): SettingsContext {
  return useOutletContext<SettingsContext>()
}
