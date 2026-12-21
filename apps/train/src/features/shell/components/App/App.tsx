/* SPDX-License-Identifier: GPL-3.0-or-later */

import { GatewayConnection } from '@loconet-web-gateway/common'
import {
  hashFor,
  Preloaded,
  pathFromHash,
  preloadable,
  useEntrance,
  useHash,
  whenIdle,
} from '@loconet-web-gateway/ui'
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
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
import routeMotion from '../../utils/routeMotion'
import routePath, { type Route, samePath } from '../../utils/routePath'
import shouldBlockLeave from '../../utils/shouldBlockLeave'
import LeaveSheet from '../LeaveSheet'
import './app.css'

const seasonPage = preloadable(() => import('../../../../pages/Season'))
const setupPage = preloadable(() => import('../../../../pages/Setup'))

const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'

function hashForPath(path: readonly string[]): string {
  return hashFor(path.join('/'))
}

/**
 * The Christmas Train app: the railway station on one fixed home screen, the settings and the
 * season's jobs sliding up over it with their details pushed in from the side, and a first-time
 * setup while the train has never been set up.
 */
export default function App() {
  const hash = useHash()
  const asked = useMemo(() => routePath(pathFromHash(hash)), [hash])
  const [{ shown, motion }, setView] = useState<{
    shown: string[]
    motion: ReturnType<typeof routeMotion>
  }>({ shown: asked, motion: null })
  const [leavingFor, setLeavingFor] = useState<string[] | null>(null)
  const [saving, setSaving] = useState(false)
  const snapshots = useTrain((state) => state.snapshots)
  const settings = useSettings()
  const [skipped, setSkipped] = useState(
    () => localStorage.getItem(SETUP_SKIPPED_KEY) !== null
  )
  const needsSetup = settings.data?.saved === false && !skipped
  const route = shown[0] as Route
  const scrolls = useRef(new Map<string, number>())
  const shownKey = shown.join('/')
  const entrance = useEntrance<HTMLDivElement>(shownKey, motion)

  useEffect(() => {
    if (samePath(asked, shown)) return
    if (shouldBlockLeave(shown[0], asked[0], hasUnsaved())) {
      setLeavingFor(asked)
      location.replace(hashForPath(shown))
      return
    }
    scrolls.current.set(shown.join('/'), window.scrollY)
    setView({ shown: asked, motion: routeMotion(shown, asked) })
  }, [asked, shown])

  useLayoutEffect(() => {
    const back = motion === 'pop' || motion === 'dismiss'
    window.scrollTo(0, back ? (scrolls.current.get(shownKey) ?? 0) : 0)
  }, [shownKey, motion])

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
    const target = leavingFor
    setLeavingFor(null)
    location.hash = hashForPath(target)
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

  const details = shown.slice(1)

  return (
    <div className="app train-app" data-route={route}>
      <GatewayConnection store={trainStore} />
      <div ref={entrance} className="app-view">
        {route === 'home' && <HomePage setupSkipped={skipped} />}
        {route === 'settings' && <SettingsPage path={details} />}
        <Suspense>
          {route === 'season' && (
            <Preloaded view={seasonPage} props={{ path: details }} />
          )}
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
      </div>
      <LeaveSheet
        open={leavingFor !== null}
        busy={saving}
        onSave={saveAndLeave}
        onDiscard={discardAndLeave}
        onStay={stay}
      />
    </div>
  )
}
