/* SPDX-License-Identifier: GPL-3.0-or-later */
import { PAGE_SPRING, RoutePage } from '@loconet-web-gateway/ui'
import { AnimatePresence, m } from 'motion/react'
import { useEffect, useState } from 'react'
import {
  ScrollRestoration,
  useLocation,
  useMatches,
  useNavigate,
  useOutlet,
} from 'react-router'

import useSettings from '../../../../hooks/useSettings'
import HomePage from '../../../../pages/Home'
import usePageChange from '../../hooks/usePageChange'
import pageEnter from '../../utils/pageEnter'
import topPage from '../../utils/topPage'
import './app.css'

const SETUP_SKIPPED_KEY = 'loconet-train-setup-skipped'
const TOP_DEPTH = 1
const UNDERNEATH = '-30%'
const INSTANT = { duration: 0 }

/** What the app gives the setup page through its outlet. */
export interface SetupOutlet {
  onSkip: () => void
  onDone: () => void
}

/**
 * The Christmas Train app: the railway station on one fixed home screen that stays put (hidden once a page fully
 * covers it, so nothing shows it through), with each top-level page entering as its route declares: the settings and
 * the first-time setup rise over it, and driving pushes in while home moves a third aside underneath, as a push
 * inside the settings does. The setup opens by itself while the train has never been set up.
 */
export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const page = topPage(pathname)
  const change = usePageChange(page === 'home' ? '/' : `/${page}`)
  const enter = pageEnter(useMatches(), TOP_DEPTH)
  const settings = useSettings()
  const [skipped, setSkipped] = useState(
    () => localStorage.getItem(SETUP_SKIPPED_KEY) !== null
  )
  const needsSetup = settings.data?.saved === false && !skipped
  const covered = page !== 'home'
  const pushedAside = covered && enter === 'push'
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
      <m.div
        className="app-home"
        inert={covered}
        aria-hidden={covered || undefined}
        initial={false}
        animate={{ x: pushedAside ? UNDERNEATH : 0 }}
        transition={change.instant || change.reduced ? INSTANT : PAGE_SPRING}
      >
        <HomePage setupSkipped={skipped} />
      </m.div>
      <AnimatePresence initial={false} custom={change}>
        {covered && (
          <RoutePage key={page} motion={enter} change={change}>
            {outlet}
          </RoutePage>
        )}
      </AnimatePresence>
      <ScrollRestoration />
    </div>
  )
}
