/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ComponentType } from 'react'

import type { AnyIconName } from '../../../../components/StationIcon'
import ApiPage from '../../../../pages/Api'
import LayoutPage from '../../../../pages/Layout'
import MonitorPage from '../../../../pages/Monitor'
import OverviewPage from '../../../../pages/Overview'
import SystemPage from '../../../../pages/System'
import ThrottlesPage from '../../../../pages/Throttles'
import TrainPage from '../../../../pages/Train'

export const pageLabels = {
  overview: 'Overview',
  throttles: 'Throttles',
  train: 'Train',
  layout: 'Layout',
  monitor: 'Monitor',
  system: 'System',
  api: 'API',
}

export type PageId = keyof typeof pageLabels

export const pageIds = Object.keys(pageLabels) as PageId[]

export const pageIcons: Record<PageId, AnyIconName> = {
  overview: 'layoutDashboard',
  throttles: 'gauge',
  layout: 'route',
  train: 'train',
  monitor: 'activity',
  system: 'cpu',
  api: 'code',
}

export const phonePageIds: PageId[] = [
  'overview',
  'throttles',
  'train',
  'monitor',
]

export const morePageIds: PageId[] = ['layout', 'system', 'api']

export const pageViews = {
  overview: OverviewPage,
  throttles: ThrottlesPage,
  layout: LayoutPage,
  train: TrainPage,
  monitor: MonitorPage,
  system: SystemPage,
  api: ApiPage,
} satisfies Record<PageId, ComponentType>
