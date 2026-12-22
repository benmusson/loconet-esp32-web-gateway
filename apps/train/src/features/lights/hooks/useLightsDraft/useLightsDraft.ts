/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsConfig } from '@loconet-web-gateway/api'

import useAutosaveDraft, {
  type AutosaveDraft,
} from '../../../../hooks/useAutosaveDraft'
import useLightsSettings from '../../../../hooks/useLightsSettings'
import useTrain from '../../../../hooks/useTrain'
import { saveLightsSettings } from '../../../../store'
import lightsErrors, { lightsToSave } from '../../utils/lightsErrors'

/** The Light Controller's settings being edited, saved as they change. */
export type LightsDraft = AutosaveDraft<LightsConfig>

/** The Light Controller's settings to edit, saved a moment after each change that needs no fixing. */
export default function useLightsDraft(): LightsDraft {
  const board = useTrain((state) => state.lights?.board ?? null)
  return useAutosaveDraft({
    key: 'lights-settings',
    saved: useLightsSettings().data?.config ?? null,
    errorsOf: (config) => lightsErrors(config, board),
    toSave: lightsToSave,
    save: saveLightsSettings,
  })
}
