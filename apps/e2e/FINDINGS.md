# Findings in the train app

The smoothness tests found these in the Christmas Train app. All of them are fixed, and
`src/report/knownIssues.ts` is empty. The numbers are from `npm run smooth` against the simulated
gateway running the timetable: before the fixes, then after.

| Check | iPhone (WebKit) | iPad (WebKit) | Android, CPU slowed 4x |
| --- | --- | --- | --- |
| Home idle: layouts a second | n/a | n/a | 57.9 → 2.2 |
| Home idle: style recalculations a second | n/a | n/a | 57.9 → 8.6 |
| Home idle: script ms a second | n/a | n/a | 42.4 → 3.6 |
| Home idle: DOM mutations a second | 18.4 → 3 | 13 → 3 | 351.9 → 3.4 |
| Home idle: endless animations on the main thread | 55 → 0 | 48 → 0 | 55 → 0 |
| Home scroll: frame time p95, ms | 612 → 78 | 734 → 88 | 33.4 → 16.7 |
| Home scroll: dropped frames, % | 96.4 → 74.1 | 97.1 → 80 | 39.3 → 0 |
| Home scroll: bottom bar jumps | 4 → 0 | 0 → 0 | 4 → 0 |
| Home to Season, ms to content | 1299 → 178 | 2212 → 223 | 223 → 152 |
| iPad landscape: home moves with the URL bar, px | | 28 → 0 | |
| iPad landscape: overscroll colour mismatches | | 1 → 0 | |

WebKit on Windows paints in software, so its dropped frames are only reported; its frame times are
held to four times those of a plain page on the same machine (about 92 ms on the iPhone).

## 1. The map redrew the train every frame, even standing still

- Measured: 58 layouts and style passes a second on the idle home page on Android, and about 350
  DOM mutations a second, nearly all `transform` attributes on the train's cars.
- Cause: `MapTrain` ran a `requestAnimationFrame` loop for as long as the map was mounted and set
  SVG `transform` attributes on every frame, which restyles and lays out the map each time.
- Fix: the train is now HTML over the map, moved by Web Animations that the compositor runs on its
  own (`hooks/useTrainMotion`). A plan is made only when news of the train arrives: from where the
  train is drawn to where it comes to rest, following the estimate (`utils/trainPath`,
  `utils/followTarget`). Nothing runs once it rests, while it has stalled or lost power, or while
  the map is off screen or the page hidden. Tunnels cut the cars with a clip path instead of an SVG
  mask.

## 2. Fifty-odd endless animations on shapes inside the map

- Measured: 45 to 59 endless animations on the main thread: falling flakes, windows, baubles,
  people, smoke, plaques and the station pulse.
- Cause: CSS animations on shapes inside an SVG run on the main thread. Every CSS animation also
  wakes React's animation event listeners at each iteration, which restyles the page.
- Fix: windows, baubles, people and plaques hold still. Snow, chimney smoke, skaters, the tree's
  lights, the pulse at the next stop and the train's steam are small HTML elements over the map,
  run as Web Animations (`components/Loop`, `utils/loops`), which fire no events. They run only
  while the map is on screen and the page is showing, and not at all with reduced motion. The lit
  windows lost their `drop-shadow` filter, and the people at the stations come and go without
  animating. The string of lights under the header, shared with the Command Station, fades with a
  Web Animation too instead of blinking with a CSS animation.

## 3. The home page was the slowest page to scroll

- Measured: 612 ms per frame at the 95th percentile on the iPhone, 734 on the iPad, and 39 %
  dropped frames on Android.
- Cause: findings 1 and 2, two full-screen snow layers (the page's and the map's), and large
  blurred shadows that WebKit repaints as tiles scroll into view, the map frame's most of all.
- Fix: findings 1 and 2; no full-screen snow on the home page; the map's frame, and the inner
  rings of the ticket and the settings cards, are outlines rather than shadows; smaller shadows on
  the ticket, the action bar, the main button, the lit buttons and the unsaved bar. The settings
  track tab, measured for the first time, went from 147 to 120 ms on the iPad.

## 4. The bottom action bar jumped while scrolling

- Measured: `.home-actions` moved by up to 262 px on 4 frames of each scroll.
- Cause: the quick buttons were hidden with `display: none` when the function pad scrolled into
  view, which changed the bar's height under the finger.
- Fix: they fade out with `visibility` and `opacity`, so the bar keeps its height.

## 5. The home page was blank until the train and its settings arrived

- Cause: `HomePage` returned nothing until both had arrived, and the settings request waited for
  the WebSocket snapshot.
- Fix: `HomeSkeleton` draws the ticket, an empty village, the departure board and the action bar
  at their final sizes, and the settings load as soon as the app starts.

## 6. On an iPad in landscape the home page resized with the URL bar

- Measured: the middle of the page moved 28 px as the viewport height changed by 56 px.
- Cause: the stage was `100dvh` tall.
- Fix: stage heights use `100svh`. Playwright cannot show a URL bar, so it changes the whole
  viewport and `svh` with it. `hooks/useStableHeight` therefore keeps the height in
  `--stable-height`, which on touch screens changes only when the width does, as on turning the
  device.

## 7. The ticket re-rendered four times a second at a station

- Cause: `StatusCard` ticked `useNow` every 250 ms for a countdown in whole seconds.
- Fix: `DepartureCountdown` ticks on its own, once a second on the second, and the station clock
  once a minute. The split-flap tiles flip with a Web Animation, so a tick wakes nothing else.

## 8. Leaving the home page was slow on WebKit

- Measured: home to season took 1.3 s on the iPhone and 2.2 s on the iPad.
- Cause: the cost of the frames drawn while the home page was still on screen (findings 1 to 3).
- Fix: findings 1 to 3. It now takes about 0.2 s.

## 9. The bottom of the home page on an iPad in landscape was a card

- Cause: in the wide layout the dock filled the bottom of the stage with `--ui-card`.
- Fix: the dock uses the page background, like the ticket and board beside the map.

## 10. Sticky bars that stick part way down counted as jumps

- Measured: the settings tabs and the unsaved bar "jumped" on every scroll.
- Cause: the harness counted the frame on which a sticky element reaches the point where it
  sticks, moving only part of the scroll, as a jump.
- Fix: the probe records where the CSS sticks each pinned element. A frame that moves it the way
  the page moves, no further than the scroll, to or from that point is not a jump.

## 11. Page changes to the home page were timed to a heading that changes

- Measured: settings to home once took 1.5 s on the iPhone, where it usually takes 0.12 s.
- Cause: the harness waited for the ticket's headline, which changes as the train moves, so a
  train event soon after the change moved the finish line.
- Fix: the home page is known by its departure board's heading, which never changes, and not
  while the skeleton shows.
