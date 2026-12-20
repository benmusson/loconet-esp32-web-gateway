import type { ComponentType } from 'react'

import ApiPage from '../../pages/Api'
import LayoutPage from '../../pages/Layout'
import MonitorPage from '../../pages/Monitor'
import SystemPage from '../../pages/System'
import ThrottlesPage from '../../pages/Throttles'

export const pages = {
  throttles: { label: 'Throttles', Page: ThrottlesPage },
  layout: { label: 'Layout', Page: LayoutPage },
  monitor: { label: 'Monitor', Page: MonitorPage },
  system: { label: 'System', Page: SystemPage },
  api: { label: 'API', Page: ApiPage },
} satisfies Record<string, { label: string; Page: ComponentType }>

export type PageId = keyof typeof pages

export const pageIds = Object.keys(pages) as PageId[]
