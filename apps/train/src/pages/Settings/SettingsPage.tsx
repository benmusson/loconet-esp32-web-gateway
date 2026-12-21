/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import {
  hashFor,
  NavBar,
  NavBarAction,
  useAsyncAction,
} from '@loconet-web-gateway/ui'
import { useEffect, useState } from 'react'

import Screen from '../../components/Screen'
import isSameConfig from '../../features/settings/utils/isSameConfig'
import settingsProblems from '../../features/settings/utils/settingsProblems'
import settingsView from '../../features/settings/utils/settingsView'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import {
  saveSettings,
  setDraftSaver,
  storeDraft,
  storedDraft,
} from '../../store'
import validateConfig from '../../utils/validateConfig'
import SettingsDetail from './SettingsDetail'
import SettingsLap from './SettingsLap'
import SettingsRoot from './SettingsRoot'
import './settings.css'

export interface SettingsPageProps {
  path: string[]
}

/**
 * Every train setting, opened over the station with Cancel and Save: the everyday choices on one
 * page in groups, and the details of each place, button and the timetable, and the test lap, a
 * step further in.
 * Changes are kept until saved or discarded, and Save says what to fix first.
 */
export default function SettingsPage({ path }: SettingsPageProps) {
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft(storedDraft())
  const [tried, setTried] = useState(false)
  const save = useAsyncAction()

  const saved = settings.data?.config
  const dirty =
    draft !== null && saved !== undefined && !isSameConfig(draft, saved)

  useEffect(() => {
    if (draft === null || saved === undefined) return
    storeDraft(isSameConfig(draft, saved) ? null : draft)
  }, [draft, saved])

  if (!draft || !saved) return null

  const errors = validateConfig(draft)
  const problems = settingsProblems(errors, draft)
  const view = settingsView(path, draft)

  const submit = async () => {
    setTried(true)
    if (problems.length > 0) return false
    const done = await save.run(async () => {
      await saveSettings(draft)
      storeDraft(null)
      setTried(false)
      return true
    })
    return done === true
  }
  setDraftSaver(submit)

  const saveAndClose = async () => {
    if (await submit()) location.hash = hashFor('home')
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (view.page === 'lap') return <SettingsLap saved={saved} />

  if (view.page !== 'root') {
    return (
      <SettingsDetail
        view={view}
        config={draft}
        errors={errors}
        onChange={setDraft}
      />
    )
  }

  return (
    <Screen
      nav={
        <NavBar
          title="Settings"
          large
          leading={<NavBarAction href={hashFor('home')}>Cancel</NavBarAction>}
          trailing={
            <NavBarAction
              strong
              disabled={!dirty || save.busy}
              onClick={saveAndClose}
            >
              Save
            </NavBarAction>
          }
        />
      }
    >
      <ErrorText error={save.error} />
      <SettingsRoot
        config={draft}
        saved={saved}
        errors={errors}
        problems={tried ? problems : []}
        onChange={setDraft}
        onRestored={(config) => {
          storeDraft(null)
          setDraft(config)
        }}
      />
    </Screen>
  )
}
