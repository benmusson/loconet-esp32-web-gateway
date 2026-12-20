import type { TrainConfig } from '@loconet-gateway/api'
import { useState } from 'react'

import useSettings from '../useSettings'

/**
 * A copy of the saved train configuration to edit, filled in once the settings have loaded.
 * @returns The draft, or null before the settings load, and a function to replace it.
 */
export default function useConfigDraft(): [
  TrainConfig | null,
  (config: TrainConfig) => void,
] {
  const saved = useSettings().data?.config ?? null
  const [draft, setDraft] = useState<TrainConfig | null>(saved)
  if (draft === null && saved !== null) setDraft(saved)
  return [draft, setDraft]
}
