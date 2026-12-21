/* SPDX-License-Identifier: GPL-3.0-or-later */

import { GatewayConnection, OfflineNotice } from '@loconet-web-gateway/common'
import {
  hashFor,
  Icon,
  Preloaded,
  preloadable,
  useHashRoute,
  whenIdle,
} from '@loconet-web-gateway/ui'
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import useSettings from '../../../../hooks/useSettings'
import useTrain from '../../../../hooks/useTrain'
import HomePage from '../../../../pages/Home'
import SettingsPage from '../../../../pages/Settings'
import {
  hasUnsaved,
  saveStoredDraft,
  settingsResource,
  storeDraft,
  trainStore,
} from '../../../../store'
import shouldBlockLeave from '../../utils/shouldBlockLeave'
import LeaveSheet from '../LeaveSheet'
import './app.css'

const seasonPage = preloadable(() => import('../../../../pages/Season'))
const setupPage = preloadable(() => import('../../../../pages/Setup'))

const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'

const routes = ['home', 'settings', 'season', 'setup'] as const

type Route = (typeof routes)[number]

/**
 * The Christmas Train app: the railway station on one fixed home screen, settings and the season's
 * jobs on their own pages, and a first-time setup while the train has never been set up.
 */
export default function App() {
  const asked = useHashRoute(routes, 'home')
  const [route, setRoute] = useState<Route>(asked)
  const [leavingFor, setLeavingFor] = useState<Route | null>(null)
  const [saving, setSaving] = useState(false)
  const connection = useTrain((state) => state.connection)
  const snapshots = useTrain((state) => state.snapshots)
  const synced = snapshots > 0
  const settings = useSettings()
  const [skipped, setSkipped] = useState(
    () => localStorage.getItem(SETUP_SKIPPED_KEY) !== null
  )
  const needsSetup = settings.data?.saved === false && !skipped

  const shownRoute = useRef(route)

  useEffect(() => {
    if (asked === route) return
    if (shouldBlockLeave(route, asked, hasUnsaved())) {
      setLeavingFor(asked)
      location.replace(hashFor(route))
      return
    }
    setRoute(asked)
  }, [asked, route])

  useLayoutEffect(() => {
    if (shownRoute.current === route) return
    shownRoute.current = route
    window.scrollTo(0, 0)
  }, [route])

  useEffect(
    () =>
      whenIdle(() => {
        seasonPage.preload()
        setupPage.preload()
      }),
    []
  )

  const stay = useCallback(() => setLeavingFor(null), [])

  const leave = () => {
    if (leavingFor === null) return
    setLeavingFor(null)
    location.hash = hashFor(leavingFor)
  }

  const discardAndLeave = () => {
    storeDraft(null)
    leave()
  }

  const saveAndLeave = async () => {
    setSaving(true)
    const saved = await saveStoredDraft()
    setSaving(false)
    if (saved) leave()
    else stay()
  }

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (hasUnsaved()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  useEffect(() => {
    settingsResource.load()
  }, [])

  useEffect(() => {
    if (snapshots > 0) settingsResource.load()
  }, [snapshots])

  useEffect(() => {
    if (needsSetup && route === 'home') location.replace(hashFor('setup'))
  }, [needsSetup, route])

  const skip = () => {
    localStorage.setItem(SETUP_SKIPPED_KEY, '1')
    setSkipped(true)
    location.hash = hashFor('home')
  }

  if (route === 'home') {
    return (
      <div className="app train-app" data-route={route}>
        <GatewayConnection store={trainStore} />
        <HomePage setupSkipped={skipped} />
      </div>
    )
  }

  return (
    <div className="app train-app" data-route={route}>
      <GatewayConnection store={trainStore} />
      <main className="app-main" data-route={route}>
        <a
          className="app-back"
          href={hashFor('home')}
          onClick={(event) => {
            if (route !== 'setup' || !needsSetup) return
            event.preventDefault()
            skip()
          }}
        >
          <Icon name="chevronLeft" size={20} />
          Back to the station
        </a>
        <OfflineNotice connection={connection} synced={synced} />
        <Suspense>
          {route === 'settings' && <SettingsPage />}
          {route === 'season' && <Preloaded view={seasonPage} props={{}} />}
          {route === 'setup' && (
            <Preloaded
              view={setupPage}
              props={{
                onSkip: skip,
                onDone: () => {
                  location.hash = hashFor('home')
                },
              }}
            />
          )}
        </Suspense>
      </main>
      {leavingFor !== null && (
        <LeaveSheet
          busy={saving}
          onSave={saveAndLeave}
          onDiscard={discardAndLeave}
          onStay={stay}
        />
      )}
    </div>
  )
}
