/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainSettingsQuery } from '@loconet-web-gateway/common'
import { Navigate, type RouteObject } from 'react-router'

import { queryClient } from '../../../store'
import App from '../components/App'

const settingsPages = () => import('../../../pages/Settings')
const setupPage = () => import('../../../pages/Setup')
const drivePage = () => import('../../../pages/Drive')
const villagePage = () => import('../../../pages/Village')

type SettingsPages = Awaited<ReturnType<typeof settingsPages>>

function settingsPage(name: keyof SettingsPages) {
  return async () => ({ Component: (await settingsPages())[name] })
}

async function settingsLoaded() {
  await queryClient.ensureQueryData(trainSettingsQuery).catch(() => null)
  return null
}

/**
 * The app's routes: home at the root, the settings with a page for the speeds and chances, the
 * clock, the test lap, each place and each button, the village lights, the village and each building, the
 * first-time setup, driving the
 * train by hand, and arranging the village. The settings, the setup and driving load on first use, and wait for the train settings
 * before they open.
 */
export const routes: RouteObject[] = [
  {
    id: 'app',
    path: '/',
    Component: App,
    HydrateFallback: () => null,
    children: [
      { id: 'home', index: true },
      {
        id: 'settings',
        path: 'settings',
        loader: settingsLoaded,
        lazy: settingsPage('SettingsLayout'),
        children: [
          {
            id: 'settings-root',
            index: true,
            lazy: settingsPage('SettingsRoot'),
          },
          {
            id: 'timetable',
            path: 'timetable',
            lazy: settingsPage('TimetablePage'),
          },
          { id: 'clock', path: 'clock', lazy: settingsPage('ClockPage') },
          { id: 'lap', path: 'lap', lazy: settingsPage('SettingsLap') },
          {
            id: 'place',
            path: 'places/:number',
            lazy: settingsPage('PlacePage'),
          },
          {
            id: 'button',
            path: 'buttons/:number',
            lazy: settingsPage('ButtonPage'),
          },
          { id: 'lights', path: 'lights', lazy: settingsPage('LightsPage') },
          {
            id: 'assign',
            path: 'lights/assign',
            lazy: settingsPage('AssignPage'),
          },
          {
            id: 'buildings',
            path: 'village',
            lazy: settingsPage('BuildingsPage'),
          },
          {
            id: 'building',
            path: 'village/:building',
            lazy: settingsPage('BuildingPage'),
          },
          { path: '*', element: <Navigate to="/settings" replace /> },
        ],
      },
      {
        id: 'drive',
        path: 'drive',
        loader: settingsLoaded,
        lazy: async () => ({ Component: (await drivePage()).default }),
      },
      {
        id: 'village',
        path: 'village',
        loader: settingsLoaded,
        lazy: async () => ({ Component: (await villagePage()).default }),
      },
      {
        id: 'setup',
        path: 'setup',
        loader: settingsLoaded,
        lazy: async () => ({ Component: (await setupPage()).default }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

/** Load the settings, setup, driving and village pages ahead of time, so they open without waiting. */
export function preloadPages(): void {
  settingsPages()
  setupPage()
  drivePage()
  villagePage()
}
