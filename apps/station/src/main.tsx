/* SPDX-License-Identifier: GPL-3.0-or-later */
import '@loconet-web-gateway/ui/theme.css'
import '@loconet-web-gateway/common/christmas.css'
import {
  connectLive,
  EXTRA_THEMES,
  networkQuery,
  trainSettingsQuery,
} from '@loconet-web-gateway/common'
import { initTheme } from '@loconet-web-gateway/ui'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'

import { THEME_KEY } from './features/shell/components/App'
import { preloadPages, routes } from './features/shell/routes'
import { dispatch, openApiQuery, queryClient } from './store'

const PRELOAD_AFTER_MS = 1_500

initTheme(THEME_KEY, EXTRA_THEMES)
connectLive({ client: queryClient, dispatch })
queryClient.prefetchQuery(trainSettingsQuery)
queryClient.prefetchQuery(networkQuery)

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
})
const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>
  )
}
setTimeout(() => {
  preloadPages()
  queryClient.prefetchQuery(openApiQuery)
}, PRELOAD_AFTER_MS)
