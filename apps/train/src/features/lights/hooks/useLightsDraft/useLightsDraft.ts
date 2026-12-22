/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsConfig } from '@loconet-web-gateway/api'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import useLightsSettings from '../../../../hooks/useLightsSettings'
import useTrain from '../../../../hooks/useTrain'
import { saveLightsSettings } from '../../../../store'
import lightsErrors, { lightsToSave } from '../../utils/lightsErrors'
import type { LightsErrors } from '../../utils/lightsRules'

const SAVE_AFTER_MS = 600

/** The lights settings being edited, saved as they change. */
export interface LightsDraft {
  config: LightsConfig | null
  errors: LightsErrors
  unsaved: boolean
  saveError: Error | null
  onChange: (config: LightsConfig) => void
}

/**
 * The lights settings to edit. A change shows at once and is saved a moment after the last one, as long as nothing
 * in it needs fixing; leaving the page saves what is waiting.
 */
export default function useLightsDraft(): LightsDraft {
  const saved = useLightsSettings().data?.config ?? null
  const board = useTrain((state) => state.lights?.board ?? null)
  const [draft, setDraft] = useState<LightsConfig | null>(null)
  const { mutate, error } = useMutation({
    mutationKey: ['lights', 'settings'],
    scope: { id: 'lights-settings' },
    mutationFn: saveLightsSettings,
  })
  const waiting = useRef<LightsConfig | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const flush = useRef(() => {})
  flush.current = () => {
    clearTimeout(timer.current)
    const config = waiting.current
    waiting.current = null
    if (!config) return
    mutate(lightsToSave(config), {
      onSuccess: () =>
        setDraft((current) => (current === config ? null : current)),
    })
  }
  useEffect(() => () => flush.current(), [])

  const config = draft ?? saved
  return {
    config,
    errors: config ? lightsErrors(config, board) : {},
    unsaved: draft !== null,
    saveError: error,
    onChange: (next) => {
      setDraft(next)
      clearTimeout(timer.current)
      const fine = Object.keys(lightsErrors(next, board)).length === 0
      waiting.current = fine ? next : null
      if (fine) timer.current = setTimeout(() => flush.current(), SAVE_AFTER_MS)
    },
  }
}
