/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { RoutePage, useBack } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { AnimatePresence, useIsPresent } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { type Location, useBlocker, useLocation, useOutlet } from 'react-router'

import isSameConfig from '../../features/settings/utils/isSameConfig'
import settingsProblems from '../../features/settings/utils/settingsProblems'
import LeaveSheet from '../../features/shell/components/LeaveSheet'
import usePageChange from '../../features/shell/hooks/usePageChange'
import shouldBlockLeave from '../../features/shell/utils/shouldBlockLeave'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import { hasUnsaved, saveSettings, storeDraft, storedDraft } from '../../store'
import validateConfig from '../../utils/validateConfig'
import type { SettingsContext } from './settingsContext'
import './settings.css'

function useShownLocation(): Location {
  const live = useLocation()
  const present = useIsPresent()
  const shown = useRef(live)
  if (present) shown.current = live
  return shown.current
}

/**
 * Every train setting, opened over the station with Cancel and Save: the everyday choices on the
 * first page in groups, and the details of each place, button, the timetable, the clock and the
 * test lap pushed in a step further. Changes are kept until saved or discarded, leaving with
 * unsaved changes asks first, and Save says what to fix first.
 */
export default function SettingsLayout() {
  const saved = useSettings().data?.config
  const [draft, setDraft] = useConfigDraft(storedDraft())
  const [tried, setTried] = useState(false)
  const location = useShownLocation()
  const change = usePageChange(location.pathname)
  const goBack = useBack()
  const save = useMutation({
    mutationFn: saveSettings,
    onSuccess: () => {
      storeDraft(null)
      setTried(false)
    },
  })
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    shouldBlockLeave(
      currentLocation.pathname,
      nextLocation.pathname,
      hasUnsaved()
    )
  )
  const dirty =
    draft !== null && saved !== undefined && !isSameConfig(draft, saved)

  useEffect(() => {
    if (draft === null || saved === undefined) return
    storeDraft(isSameConfig(draft, saved) ? null : draft)
  }, [draft, saved])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasUnsaved()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const errors = draft ? validateConfig(draft) : {}
  const problems = draft ? settingsProblems(errors, draft) : []

  const submit = async (config: TrainConfig) => {
    setTried(true)
    if (problems.length > 0) return false
    return save.mutateAsync(config).then(
      () => true,
      () => false
    )
  }

  const context: SettingsContext | null =
    draft && saved
      ? {
          draft,
          saved,
          dirty,
          errors,
          problems: tried ? problems : [],
          saving: save.isPending,
          saveError: save.error,
          onChange: setDraft,
          onRestored: (config) => {
            storeDraft(null)
            setDraft(config)
          },
          onSave: async () => {
            if (await submit(draft)) goBack('/')
            else window.scrollTo({ top: 0, behavior: 'smooth' })
          },
        }
      : null
  const outlet = useOutlet(context)
  if (!context || !draft) return null

  return (
    <>
      <AnimatePresence initial={false} custom={change}>
        <RoutePage key={location.pathname} motion="slide" change={change}>
          {outlet}
        </RoutePage>
      </AnimatePresence>
      <LeaveSheet
        open={blocker.state === 'blocked'}
        busy={save.isPending}
        onSave={async () => {
          if (await submit(draft)) blocker.proceed?.()
          else blocker.reset?.()
        }}
        onDiscard={() => {
          storeDraft(null)
          setDraft(context.saved)
          blocker.proceed?.()
        }}
        onStay={() => blocker.reset?.()}
      />
    </>
  )
}
