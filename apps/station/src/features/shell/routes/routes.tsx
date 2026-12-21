/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Navigate, type RouteObject } from 'react-router'

import OverviewPage from '../../../pages/Overview'
import App from '../components/App'

const pages = {
  throttles: () => import('../../../pages/Throttles'),
  train: () => import('../../../pages/Train'),
  layout: () => import('../../../pages/Layout'),
  monitor: () => import('../../../pages/Monitor'),
  system: () => import('../../../pages/System'),
  api: () => import('../../../pages/Api'),
}

function lazyPage(id: keyof typeof pages): RouteObject {
  return {
    id,
    path: id,
    lazy: async () => ({ Component: (await pages[id]()).default }),
  }
}

/**
 * The Command Station's routes: the overview at the root and one route for each other page, each
 * loaded on first use.
 */
export const routes: RouteObject[] = [
  {
    id: 'app',
    path: '/',
    Component: App,
    children: [
      { id: 'overview', index: true, Component: OverviewPage },
      lazyPage('throttles'),
      lazyPage('train'),
      lazyPage('layout'),
      lazyPage('monitor'),
      lazyPage('system'),
      lazyPage('api'),
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

/** Load every page ahead of time, so each opens without waiting. */
export function preloadPages(): void {
  for (const load of Object.values(pages)) load()
}
