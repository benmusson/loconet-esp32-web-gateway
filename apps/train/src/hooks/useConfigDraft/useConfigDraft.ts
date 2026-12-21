/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useState } from 'react'

import useSettings from '../useSettings'

/**
 * A copy of the saved train configuration to edit, filled in once the settings have loaded.
 * @param kept Unsaved changes from earlier to carry on with instead of the saved settings.
 * @returns The draft, or null before the settings load, and a function to replace it.
 */
export default function useConfigDraft(
  kept: TrainConfig | null = null
): [TrainConfig | null, (config: TrainConfig) => void] {
  const saved = useSettings().data?.config ?? null
  const [draft, setDraft] = useState<TrainConfig | null>(() => kept ?? saved)
  if (draft === null && saved !== null) setDraft(saved)
  return [draft, setDraft]
}
