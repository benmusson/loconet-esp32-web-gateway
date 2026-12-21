/* SPDX-License-Identifier: GPL-3.0-or-later */
type Shape = [tag: string, attributes: Record<string, string>]

const path = (d: string): Shape => ['path', { d }]
const circle = (cx: string, cy: string, r: string): Shape => [
  'circle',
  { cx, cy, r },
]
const rect = (x: string, y: string, size: string, rx: string): Shape => [
  'rect',
  { x, y, width: size, height: size, rx },
]

export const stationIcons = {
  activity: [
    path(
      'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2'
    ),
  ],
  arrowUpRight: [path('M7 7h10v10'), path('M7 17 17 7')],
  clock: [circle('12', '12', '10'), path('M12 6v6l4 2')],
  code: [path('m16 18 6-6-6-6'), path('m8 6-6 6 6 6')],
  cpu: [
    rect('4', '4', '16', '2'),
    rect('9', '9', '6', '1'),
    path('M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2'),
  ],
  externalLink: [
    path('M15 3h6v6'),
    path('M10 14 21 3'),
    path('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'),
  ],
  flag: [
    path(
      'M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528'
    ),
  ],
  gauge: [path('m12 14 4-4'), path('M3.34 19a10 10 0 1 1 17.32 0')],
  layoutDashboard: [
    ['rect', { x: '3', y: '3', width: '7', height: '9', rx: '1' }],
    ['rect', { x: '14', y: '3', width: '7', height: '5', rx: '1' }],
    ['rect', { x: '14', y: '12', width: '7', height: '9', rx: '1' }],
    ['rect', { x: '3', y: '16', width: '7', height: '5', rx: '1' }],
  ],
  mapPin: [
    path(
      'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0'
    ),
    circle('12', '10', '3'),
  ],
  menu: [path('M4 6h16'), path('M4 12h16'), path('M4 18h16')],
  radio: [
    circle('12', '12', '2'),
    path('M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49'),
    path('M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14'),
  ],
  route: [
    circle('6', '19', '3'),
    path('M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15'),
    circle('18', '5', '3'),
  ],
  search: [circle('11', '11', '8'), path('m21 21-4.3-4.3')],
  split: [
    path('M16 3h5v5'),
    path('M8 3H3v5'),
    path('M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3'),
    path('m15 9 6-6'),
  ],
  wifi: [
    path('M12 20h.01'),
    path('M2 8.82a15 15 0 0 1 20 0'),
    path('M5 12.859a10 10 0 0 1 14 0'),
    path('M8.5 16.429a5 5 0 0 1 7 0'),
  ],
} satisfies Record<string, Shape[]>

export type StationIconName = keyof typeof stationIcons
export type { Shape }
