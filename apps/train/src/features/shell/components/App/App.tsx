/* SPDX-License-Identifier: GPL-3.0-or-later */
import { RoutePage } from '@loconet-web-gateway/ui'
import { AnimatePresence } from 'motion/react'
import { useEffect, useState } from 'react'
import {
  ScrollRestoration,
  useLocation,
  useNavigate,
  useOutlet,
} from 'react-router'

import useSettings from '../../../../hooks/useSettings'
import HomePage from '../../../../pages/Home'
import usePageChange from '../../hooks/usePageChange'
import topPage from '../../utils/topPage'
import './app.css'

const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'

/** What the app gives the setup page through its outlet. */
export interface SetupOutlet {
  onSkip: () => void
  onDone: () => void
}

/**
 * The Christmas Train app: the railway station on one fixed home screen that stays put (hidden once a page fully
 * covers it, so nothing shows it through), with the settings and the first-time setup rising over it, driving pushed in over it from the side, and
 * the setup opened by itself while the train has never been set up.
 */
export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const page = topPage(pathname)
  const change = usePageChange(page === 'home' ? '/' : `/${page}`)
  const settings = useSettings()
  const [skipped, setSkipped] = useState(
    () => localStorage.getItem(SETUP_SKIPPED_KEY) !== null
  )
  const needsSetup = settings.data?.saved === false && !skipped
  const covered = page !== 'home'
  const outlet = useOutlet({
    onSkip: () => {
      localStorage.setItem(SETUP_SKIPPED_KEY, '1')
      setSkipped(true)
      navigate('/')
    },
    onDone: () => navigate('/'),
  } satisfies SetupOutlet)

  useEffect(() => {
    if (needsSetup && page === 'home') navigate('/setup', { replace: true })
  }, [needsSetup, page, navigate])

  return (
    <div className="app train-app" data-route={page}>
      <div
        className="app-home"
        inert={covered}
        aria-hidden={covered || undefined}
      >
        <HomePage setupSkipped={skipped} />
      </div>
      <AnimatePresence initial={false} custom={change}>
        {covered && (
          <RoutePage
            key={page}
            motion={page === 'drive' ? 'slide' : 'sheet'}
            change={change}
          >
            {outlet}
          </RoutePage>
        )}
      </AnimatePresence>
      <ScrollRestoration />
    </div>
  )
}
