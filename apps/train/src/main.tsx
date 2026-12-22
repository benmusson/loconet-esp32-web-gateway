/* SPDX-License-Identifier: GPL-3.0-or-later */
import '@loconet-web-gateway/ui/theme.css'
import './theme/palette.css'
import { connectLive, trainSettingsQuery } from '@loconet-web-gateway/common'
import { applyMotionTokens } from '@loconet-web-gateway/ui'
import { QueryClientProvider } from '@tanstack/react-query'
import { LazyMotion } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'

import { preloadPages, routes } from './features/shell/routes'
import { dispatch, queryClient } from './store'

const PRELOAD_AFTER_MS = 1_500

const motionFeatures = () =>
  import('./motionFeatures').then((module) => module.default)

applyMotionTokens()
connectLive({ client: queryClient, dispatch })
queryClient.prefetchQuery(trainSettingsQuery)

const router = createBrowserRouter(routes)
const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <LazyMotion features={motionFeatures} strict>
          <RouterProvider router={router} useTransitions={false} />
        </LazyMotion>
      </QueryClientProvider>
    </StrictMode>
  )
}
setTimeout(preloadPages, PRELOAD_AFTER_MS)
