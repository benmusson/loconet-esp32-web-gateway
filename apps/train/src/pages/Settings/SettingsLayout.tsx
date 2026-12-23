/* SPDX-License-Identifier: GPL-3.0-or-later */
import { RoutePage } from '@loconet-web-gateway/ui'
import { AnimatePresence, useIsPresent } from 'motion/react'
import { useRef, useState } from 'react'
import { type Location, useLocation, useMatches, useOutlet } from 'react-router'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import settingsProblems from '../../features/settings/utils/settingsProblems'
import useLeaveGuard from '../../features/shell/hooks/useLeaveGuard'
import usePageChange from '../../features/shell/hooks/usePageChange'
import pageEnter from '../../features/shell/utils/pageEnter'
import topPage from '../../features/shell/utils/topPage'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import useAutoSave, { type AutoSave } from '../../hooks/useAutoSave'
import useSettings from '../../hooks/useSettings'
import { saveSettings } from '../../store'
import validateConfig from '../../utils/validateConfig'
import type { SettingsContext } from './settingsContext'
import './settings.css'

const PAGE_DEPTH = 2

type Form = Pick<AutoSave<unknown>, 'unsaved' | 'errors' | 'discard'>

const waiting = (form: Form) =>
  form.unsaved && Object.keys(form.errors).length > 0

const editedErrors = (form: Form) => (form.unsaved ? form.errors : {})

function useShownLocation(): Location {
  const live = useLocation()
  const present = useIsPresent()
  const shown = useRef(live)
  if (present) shown.current = live
  return shown.current
}

/**
 * Every setting, opened over the station: the everyday choices on the first page in groups, and the details pushed in
 * a step further, each page entering as its route declares. The train settings, the lights and the village are edited
 * here for every page, and changes save as they are made; one that needs fixing waits with what is wrong shown beside
 * it and listed on the first page, and leaving with it asks first, as does leaving a page that holds work of its own.
 */
export default function SettingsLayout() {
  const saved = useSettings().data?.config ?? null
  const train = useAutoSave({
    key: 'train',
    saved,
    errorsOf: validateConfig,
    save: saveSettings,
  })
  const lights = useLightsDraft()
  const village = useVillageDraft()
  const location = useShownLocation()
  const change = usePageChange(location.pathname)
  const enter = pageEnter(useMatches(), PAGE_DEPTH)
  const draft = train.value
  const problems = draft
    ? settingsProblems(
        {
          ...train.errors,
          ...editedErrors(lights),
          ...editedErrors(village),
        },
        { train: draft, village: village.value }
      )
    : []
  const [held, setHeld] = useState<{ discard: () => void } | null>(null)
  const forms: Form[] = [train, lights, village]
  const leave = useLeaveGuard({
    pending: forms.some(waiting) || held !== null,
    onDiscard: () => {
      for (const form of forms) if (waiting(form)) form.discard()
      held?.discard()
    },
    stays: (to) => held === null && topPage(to) === 'settings',
  })

  const context: SettingsContext | null =
    draft && saved
      ? {
          draft,
          saved,
          errors: train.errors,
          problems,
          onChange: train.onChange,
          lights,
          village,
          onRestored: () => {
            for (const form of forms) form.discard()
          },
          onHold: (discard) => setHeld(discard ? { discard } : null),
        }
      : null
  const outlet = useOutlet(context)
  if (!context) return null

  return (
    <>
      <AnimatePresence initial={false} custom={change}>
        <RoutePage key={location.pathname} motion={enter} change={change}>
          {outlet}
        </RoutePage>
      </AnimatePresence>
      {leave}
    </>
  )
}
