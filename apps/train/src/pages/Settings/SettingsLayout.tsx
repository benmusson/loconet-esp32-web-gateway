/* SPDX-License-Identifier: GPL-3.0-or-later */
import { RoutePage } from '@loconet-web-gateway/ui'
import { AnimatePresence, useIsPresent } from 'motion/react'
import { useRef } from 'react'
import { type Location, useLocation, useMatches, useOutlet } from 'react-router'

import settingsProblems from '../../features/settings/utils/settingsProblems'
import useLeaveGuard from '../../features/shell/hooks/useLeaveGuard'
import usePageChange from '../../features/shell/hooks/usePageChange'
import pageEnter from '../../features/shell/utils/pageEnter'
import topPage from '../../features/shell/utils/topPage'
import useAutoSave from '../../hooks/useAutoSave'
import useSettings from '../../hooks/useSettings'
import { saveSettings } from '../../store'
import validateConfig from '../../utils/validateConfig'
import type { SettingsContext } from './settingsContext'
import './settings.css'

const PAGE_DEPTH = 2

function useShownLocation(): Location {
  const live = useLocation()
  const present = useIsPresent()
  const shown = useRef(live)
  if (present) shown.current = live
  return shown.current
}

/**
 * Every train setting, opened over the station: the everyday choices on the first page in groups, and the details
 * pushed in a step further, each page entering as its route declares. Changes save as they are made; one that needs
 * fixing waits with what is wrong shown beside it and listed on the first page, and leaving with it asks first.
 */
export default function SettingsLayout() {
  const saved = useSettings().data?.config ?? null
  const train = useAutoSave({
    key: 'train',
    saved,
    errorsOf: validateConfig,
    save: saveSettings,
  })
  const location = useShownLocation()
  const change = usePageChange(location.pathname)
  const enter = pageEnter(useMatches(), PAGE_DEPTH)
  const draft = train.value
  const problems = draft ? settingsProblems(train.errors, draft) : []
  const leave = useLeaveGuard({
    pending: train.unsaved && problems.length > 0,
    onDiscard: train.discard,
    stays: (to) => topPage(to) === 'settings',
  })

  const context: SettingsContext | null =
    draft && saved
      ? {
          draft,
          saved,
          errors: train.errors,
          problems,
          onChange: train.onChange,
          onRestored: train.discard,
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
