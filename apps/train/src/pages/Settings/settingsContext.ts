/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useOutletContext } from 'react-router'

import type { SettingsProblem } from '../../features/settings/utils/settingsProblems'
import type { ConfigErrors } from '../../utils/validateConfig'

/**
 * What the settings layout gives each settings page: the train settings, saved as they change, and a way for a page to
 * hold work it keeps to itself, such as a track half built, so leaving it asks first.
 */
export interface SettingsContext {
  draft: TrainConfig
  saved: TrainConfig
  errors: ConfigErrors
  problems: SettingsProblem[]
  onChange: (config: TrainConfig) => void
  onRestored: () => void
  onHold: (discard: (() => void) | null) => void
}

/** The train settings being edited and what to do with them, from the settings layout. */
export function useSettingsContext(): SettingsContext {
  return useOutletContext<SettingsContext>()
}
