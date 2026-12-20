export type Shape = [tag: string, attributes: Record<string, string>]

const path = (d: string): Shape => ['path', { d }]

export const icons = {
  arrowLeft: [path('m12 19-7-7 7-7'), path('M19 12H5')],
  arrowRight: [path('M5 12h14'), path('m12 5 7 7-7 7')],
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
