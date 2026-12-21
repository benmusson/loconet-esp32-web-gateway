/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { AnyIconName } from '../../../../components/StationIcon'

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
