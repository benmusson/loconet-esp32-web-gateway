/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  lightsSettingsQuery,
  trainSettingsQuery,
  villageQuery,
} from '@loconet-web-gateway/common'
import { Navigate, type RouteObject } from 'react-router'

import { queryClient } from '../../../store'
import App from '../components/App'
import type { PageHandle } from '../utils/pageEnter'

const settingsPages = () => import('../../../pages/Settings')
const setupPage = () => import('../../../pages/Setup')
const drivePage = () => import('../../../pages/Drive')

type SettingsPages = Awaited<ReturnType<typeof settingsPages>>

function settingsPage(name: keyof SettingsPages) {
  return async () => ({ Component: (await settingsPages())[name] })
}

const SHEET: PageHandle = { enter: 'sheet' }
const PUSH: PageHandle = { enter: 'push' }

async function settingsLoaded() {
  const loads: Promise<unknown>[] = [
    queryClient.ensureQueryData(trainSettingsQuery),
    queryClient.ensureQueryData(villageQuery),
    queryClient.ensureQueryData(lightsSettingsQuery),
  ]
  await Promise.all(loads.map((load) => load.catch(() => null)))
  return null
}

/**
 * The app's routes: home at the root, the settings with a page for the speeds and chances, the clock, the test lap,
 * each place and each button, the village lights and their moments, the village, arranging it and each building, the first-time setup,
 * and driving the train by hand. Each top-level page declares how it enters (the settings and the setup rise as
 * sheets, driving pushes in); every page inside the settings pushes. The settings, the setup and driving load on
 * first use, and wait for the train settings, the village and the lights before they open, so no page changes size
 * as it pushes in.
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
        handle: SHEET,
        loader: settingsLoaded,
        lazy: settingsPage('SettingsLayout'),
        children: [
          {
            id: 'settings-root',
            index: true,
            lazy: settingsPage('SettingsRoot'),
          },
          { id: 'train', path: 'train', lazy: settingsPage('TrainPage') },
          {
            id: 'timetable',
            path: 'timetable',
            lazy: settingsPage('TimetablePage'),
          },
          {
            id: 'speeds',
            path: 'timetable/speeds',
            lazy: settingsPage('SpeedsPage'),
          },
          {
            id: 'schedule',
            path: 'schedule',
            lazy: settingsPage('SchedulePage'),
          },
          { id: 'places', path: 'places', lazy: settingsPage('PlacesPage') },
          {
            id: 'controller',
            path: 'controller',
            lazy: settingsPage('ControllerPage'),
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
            id: 'moments',
            path: 'lights/moments',
            lazy: settingsPage('MomentsPage'),
          },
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
            id: 'arrange',
            path: 'village/arrange',
            lazy: settingsPage('ArrangePage'),
          },
          { path: '*', element: <Navigate to="/settings" replace /> },
        ],
      },
      {
        id: 'drive',
        path: 'drive',
        handle: PUSH,
        loader: settingsLoaded,
        lazy: async () => ({ Component: (await drivePage()).default }),
      },
      {
        id: 'setup',
        path: 'setup',
        handle: SHEET,
        loader: settingsLoaded,
        lazy: async () => ({ Component: (await setupPage()).default }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

/** Load the settings, setup and driving pages ahead of time, so they open without waiting. */
export function preloadPages(): void {
  settingsPages()
  setupPage()
  drivePage()
}
