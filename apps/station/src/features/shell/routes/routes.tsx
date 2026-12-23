/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Navigate, type RouteObject } from 'react-router'

import ApiPage from '../../../pages/Api'
import LayoutPage from '../../../pages/Layout'
import MonitorPage from '../../../pages/Monitor'
import OverviewPage from '../../../pages/Overview'
import PerformancePage from '../../../pages/Performance'
import SystemPage from '../../../pages/System'
import ThrottlesPage from '../../../pages/Throttles'
import TrainPage from '../../../pages/Train'
import App from '../components/App'

/**
 * The Command Station's routes: the overview at the root and one route for each other page. The
 * pages are in the main bundle, in the order their styles cascade.
 */
export const routes: RouteObject[] = [
  {
    id: 'app',
    path: '/',
    Component: App,
    children: [
      { id: 'overview', index: true, Component: OverviewPage },
      { id: 'throttles', path: 'throttles', Component: ThrottlesPage },
      { id: 'train', path: 'train', Component: TrainPage },
      { id: 'layout', path: 'layout', Component: LayoutPage },
      { id: 'monitor', path: 'monitor', Component: MonitorPage },
      { id: 'system', path: 'system', Component: SystemPage },
      {
        id: 'performance',
        path: 'performance',
        Component: PerformancePage,
      },
      { id: 'api', path: 'api', Component: ApiPage },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]
