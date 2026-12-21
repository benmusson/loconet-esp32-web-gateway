# Findings in the train app

What the smoothness tests found in the Christmas Train app. All of it is fixed and
`src/report/knownIssues.ts` is empty. Numbers are from `npm run smooth`, before and after the fixes.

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

WebKit on Windows paints in software, so its dropped frames are only reported and its frame times
are held to four times a plain page's on the same machine (about 92 ms on the iPhone).

## 1. The map redrew the train every frame, even standing still

`MapTrain` set SVG `transform` attributes in a `requestAnimationFrame` loop for as long as the map
was mounted. The train is now HTML over the map, moved by Web Animations planned only when news of
the train arrives (`hooks/useTrainMotion`, `utils/trainPath`, `utils/followTarget`), and nothing
runs while it rests or the map is hidden.

## 2. Fifty-odd endless animations on shapes inside the map

CSS animations on SVG shapes run on the main thread and wake React's animation listeners. Windows,
baubles, people and plaques now hold still; snow, smoke, skaters, the tree's lights, the next stop's
pulse and the steam are small HTML elements run as Web Animations (`components/Loop`,
`utils/loops`), only while the map shows and not with reduced motion. The header's lights fade
with a Web Animation too.

## 3. The home page was the slowest page to scroll

Findings 1 and 2, two full-screen snow layers and large blurred shadows that WebKit repaints as
tiles scroll in. The home page lost its full-screen snow, the map frame and the inner rings of the
ticket and settings cards became outlines, and the remaining shadows are smaller.

## 4. The bottom action bar jumped while scrolling

The quick buttons were hidden with `display: none` when the function pad scrolled into view,
changing the bar's height. They fade out with `visibility` and `opacity` instead.

## 5. The home page was blank until the train and its settings arrived

`HomePage` rendered nothing until both arrived. `HomeSkeleton` draws the page at its final sizes,
and the settings load as soon as the app starts.

## 6. On an iPad in landscape the home page resized with the URL bar

The stage was `100dvh` tall. It uses `100svh`, and `hooks/useStableHeight` keeps the height in
`--stable-height`, which on touch screens changes only with the width.

## 7. The ticket re-rendered four times a second at a station

`StatusCard` ticked every 250 ms for a countdown in whole seconds. `DepartureCountdown` ticks on
its own once a second, the station clock once a minute, and the split-flap tiles flip with a Web
Animation.

## 8. Leaving the home page was slow on WebKit

The cost of drawing the home page while it was still on screen. Fixed by findings 1 to 3.

## 9. The bottom of the home page on an iPad in landscape was a card

The dock filled the bottom of the stage with `--ui-card`. It uses the page background.

## 10. Sticky bars that stick part way down counted as jumps

A harness bug: the frame on which a sticky element reaches its sticking point moves it only part
of the scroll. The probe now records where the CSS sticks each pinned element and allows that move.

## 11. Page changes to the home page were timed to a heading that changes

A harness bug: the ticket's headline changes as the train moves. The home page is known by its
departure board's heading instead, and not while the skeleton shows.
