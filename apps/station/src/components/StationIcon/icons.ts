/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  Activity,
  ArrowUpRight,
  ChartBar,
  Clock,
  Code,
  Cpu,
  ExternalLink,
  Flag,
  Gauge,
  LayoutDashboard,
  type LucideIcon,
  MapPin,
  Menu,
  Radio,
  Route,
  Search,
  Split,
  Wifi,
} from 'lucide-react'

/** The extra Lucide icons the Command Station uses, by the names it uses for them. */
export const stationIcons = {
  activity: Activity,
  arrowUpRight: ArrowUpRight,
  chartBar: ChartBar,
  clock: Clock,
  code: Code,
  cpu: Cpu,
  externalLink: ExternalLink,
  flag: Flag,
  gauge: Gauge,
  layoutDashboard: LayoutDashboard,
  mapPin: MapPin,
  menu: Menu,
  radio: Radio,
  route: Route,
  search: Search,
  split: Split,
  wifi: Wifi,
} satisfies Record<string, LucideIcon>

export type StationIconName = keyof typeof stationIcons
