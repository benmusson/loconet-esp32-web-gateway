/* SPDX-License-Identifier: GPL-3.0-or-later */
export type Shape = [tag: string, attributes: Record<string, string>]

const path = (d: string): Shape => ['path', { d }]

export const icons = {
  arrowLeft: [path('m12 19-7-7 7-7'), path('M19 12H5')],
  arrowRight: [path('M5 12h14'), path('m12 5 7 7-7 7')],
  bell: [
    path('M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'),
    path('M10.3 21a1.94 1.94 0 0 0 3.4 0'),
  ],
  calendar: [
    ['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2' }],
    path('M16 2v4'),
    path('M8 2v4'),
    path('M3 10h18'),
  ],
  chevronDown: [path('m6 9 6 6 6-6')],
  chevronLeft: [path('m15 18-6-6 6-6')],
  chevronUp: [path('m18 15-6-6-6 6')],
  clock: [['circle', { cx: '12', cy: '12', r: '10' }], path('M12 6v6l4 2')],
  cloud: [path('M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z')],
  ellipsis: [
    ['circle', { cx: '12', cy: '12', r: '1' }],
    ['circle', { cx: '19', cy: '12', r: '1' }],
    ['circle', { cx: '5', cy: '12', r: '1' }],
  ],
  flag: [
    path('M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z'),
    path('M4 22v-7'),
  ],
  gauge: [path('m12 14 4-4'), path('M3.34 19a10 10 0 1 1 17.32 0')],
  house: [
    path('M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8'),
    path(
      'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'
    ),
  ],
  lightbulb: [
    path(
      'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5'
    ),
    path('M9 18h6'),
    path('M10 22h4'),
  ],
  listChecks: [
    path('m3 17 2 2 4-4'),
    path('m3 7 2 2 4-4'),
    path('M13 6h8'),
    path('M13 12h8'),
    path('M13 18h8'),
  ],
  lock: [
    ['rect', { width: '18', height: '11', x: '3', y: '11', rx: '2' }],
    path('M7 11V7a5 5 0 0 1 10 0v4'),
  ],
  megaphone: [
    path('m3 11 18-5v12L3 14v-3z'),
    path('M11.6 16.8a3 3 0 1 1-5.8-1.6'),
  ],
  package: [
    path('m7.5 4.27 9 5.15'),
    path(
      'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z'
    ),
    path('m3.3 7 8.7 5 8.7-5'),
    path('M12 22V12'),
  ],
  sliders: [
    path('M4 21v-7'),
    path('M4 10V3'),
    path('M12 21v-9'),
    path('M12 8V3'),
    path('M20 21v-5'),
    path('M20 12V3'),
    path('M2 14h4'),
    path('M10 8h4'),
    path('M18 16h4'),
  ],
  sparkles: [
    path(
      'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z'
    ),
  ],
  users: [
    path('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'),
    ['circle', { cx: '9', cy: '7', r: '4' }],
    path('M22 21v-2a4 4 0 0 0-3-3.87'),
    path('M16 3.13a4 4 0 0 1 0 7.75'),
  ],
  check: [path('M20 6 9 17l-5-5')],
  chevronRight: [path('m9 18 6-6-6-6')],
  circleAlert: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    path('M12 8v4'),
    path('M12 16h.01'),
  ],
  download: [
    path('M12 15V3'),
    path('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'),
    path('m7 10 5 5 5-5'),
  ],
  minus: [path('M5 12h14')],
  moon: [path('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z')],
  octagonX: [
    path('m15 9-6 6'),
    path(
      'M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z'
    ),
    path('m9 9 6 6'),
  ],
  pause: [
    ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1' }],
    ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1' }],
  ],
  play: [['polygon', { points: '6 3 20 12 6 21 6 3' }]],
  plus: [path('M5 12h14'), path('M12 5v14')],
  power: [path('M12 2v10'), path('M18.4 6.6a9 9 0 1 1-12.77.04')],
  refresh: [
    path('M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'),
    path('M21 3v5h-5'),
    path('M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'),
    path('M8 16H3v5'),
  ],
  rotateCcw: [
    path('M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'),
    path('M3 3v5h5'),
  ],
  square: [['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }]],
  sun: [
    ['circle', { cx: '12', cy: '12', r: '4' }],
    path('M12 2v2'),
    path('M12 20v2'),
    path('m4.93 4.93 1.41 1.41'),
    path('m17.66 17.66 1.41 1.41'),
    path('M2 12h2'),
    path('M20 12h2'),
    path('m6.34 17.66-1.41 1.41'),
    path('m19.07 4.93-1.41 1.41'),
  ],
  trash: [
    path('M3 6h18'),
    path('M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6'),
    path('M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'),
  ],
  treePine: [
    [
      'polygon',
      {
        points:
          '12 2 17 9 14.5 9 19 15 15.5 15 20 20 4 20 8.5 15 5 15 9.5 9 7 9',
      },
    ],
    path('M12 20v3'),
  ],
  train: [
    path('M8 3.1V7a4 4 0 0 0 8 0V3.1'),
    path('m9 15-1-1'),
    path('m15 15 1-1'),
    path('M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z'),
    path('m8 19-2 3'),
    path('m16 19 2 3'),
  ],
  upload: [
    path('M12 3v12'),
    path('m17 8-5-5-5 5'),
    path('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'),
  ],
  x: [path('M18 6 6 18'), path('m6 6 12 12')],
} satisfies Record<string, Shape[]>

export type IconName = keyof typeof icons
