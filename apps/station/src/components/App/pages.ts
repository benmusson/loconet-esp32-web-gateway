import type { ComponentType } from 'react'

import ApiPage from '../../pages/Api'
import LayoutPage from '../../pages/Layout'
import MonitorPage from '../../pages/Monitor'
import SystemPage from '../../pages/System'
import ThrottlesPage from '../../pages/Throttles'

export const pageLabels = {
  throttles: 'Throttles',
  layout: 'Layout',
  monitor: 'Monitor',
  system: 'System',
  api: 'API',
}

export type PageId = keyof typeof pageLabels

export const pageIds = Object.keys(pageLabels) as PageId[]

export const pageViews = {
  throttles: ThrottlesPage,
  layout: LayoutPage,
  monitor: MonitorPage,
  system: SystemPage,
  api: ApiPage,
} satisfies Record<PageId, ComponentType>
