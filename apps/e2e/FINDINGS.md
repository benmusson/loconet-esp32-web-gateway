# Findings in the train app's pages

The smoothness tests found these in code that is being rewritten (`apps/train/src/pages/*`, the map
and the cards), so they are written down here instead of fixed. Each has what the tests measured,
the cause and the fix. The numbers are from `npm run smooth` against the simulated gateway with the
show running. `src/report/knownIssues.ts` lists the checks each finding puts over budget; they are
reported but do not fail the run. Delete an entry there once the rewrite fixes it.

## 1. The map redraws the train every frame, even when it stands still

- Measured: the home page, left alone, does 59 layouts and 59 style recalculations a second on the
  throttled Android phone (44 on the desktop), 43 ms of script a second and about 370 DOM
  mutations a second, nearly all `transform` and `visibility` attributes on `g.map-train` and its
  cars. Every other page in both apps stays under 5 layouts a second.
- Cause: `components/MapTrain/MapTrain.tsx` runs a `requestAnimationFrame` loop for as long as the
  map is mounted. Every frame it calls `setAttribute('visibility', …)` on the train and
  `setAttribute('transform', …)` on the four cars and the smoke, whether anything moved or not.
  Changing an SVG `transform` attribute invalidates style and layout of the subtree, so the page
  does a full style and layout pass every frame, forever: while the train is parked, dwelling or
  stalled, while the map is scrolled off screen and while the tab is in the background.
- Fix:
  - Only write when the value changes: keep the last transform string per car and skip the
    `setAttribute` when it is the same; set `visibility` only when it flips.
  - Stop the loop when the train is not moving and the shown position has caught up with the
    target; start it again from a `trainStore` subscription when a train event arrives.
  - Pause it while the map is out of view (`useInView` already exists) and while
    `document.hidden`.
  - Move the cars with the CSS `transform` property (`element.style.transform`) rather than the
    attribute.

## 2. Fifty-odd endless animations on shapes inside the map's SVG

- Measured: 45 to 59 endless animations on the home page that run on the main thread on every
  device: `circle.map-flake` x20 (`map-snowfall`), `map-skater`, `map-bauble`, `map-person` and
  `map-caroler` (`map-bob`), `rect.map-window` (`map-flicker`), `map-chimney-puff`, `map-puff`,
  `map-plaque-board` (`map-breathe`) and `map-station-pulse`. No other page has any.
- Cause: `components/VillageMap/villageMap.css` and the `Map*` components animate `transform`,
  `translate` and `opacity` on individual SVG shapes. On HTML elements the compositor runs those
  without the main thread; on shapes inside an SVG, WebKit (and often Chromium) restyles and
  repaints the map every frame instead. `.map-building[data-lit] .map-window` also has
  `filter: drop-shadow`, re-rasterised at every `map-flicker` step, and `.map-train > g` has a
  `drop-shadow` that is re-rasterised as the train moves.
- Fix:
  - Draw the falling snow over the map as one HTML layer (two pseudo-elements with a transform
    animation, like `Snowfall` in `apps/common`), not twenty animated circles.
  - Animate fewer, larger groups: one `<g>` for all the carollers, one for both skaters.
  - Replace the `drop-shadow` filters with a darker shape drawn under the windows and the cars.
  - Pause every map animation while the map is out of view or the train is parked:
    `.village-map[data-paused] * { animation-play-state: paused }`, set from `useInView`.

## 3. The home page is the slowest page to scroll in either app

- Measured: on the iPhone (WebKit) the home page takes 512 ms per frame at the 95th percentile
  while scrolling, against a budget of 108 ms (four times a plain page with a sticky header and a
  fixed bar on the same machine, 27 ms); every Command Station page is between 39 and 69 ms. On
  the throttled Android phone 41 % of the frames were dropped while scrolling it, against 0 to
  6 % on every other page.
- Cause: findings 1 and 2 restyle and repaint the map every frame, and around it are expensive
  layers: `.village-map` has a 40 px blurred `box-shadow`, `.status-card` and `.tonight` a 30 px
  one with two inset rings, and `.home-actions` a `backdrop-filter` (finding 4).
- Fix: findings 1, 2 and 4 first; then smaller shadows (a 1 px ring and a short 8 px shadow look
  the same at phone size) and `contain: paint` on `.village-map`.

## 4. The bottom action bar on the home page jumps while scrolling

- Measured: `.home-actions`, sticky to the bottom of the screen, moved by something other than the
  scroll on 4 frames of each scroll on the iPhone (by up to 262 px) and 3 on Android (41 px).
- Cause: `pages/Home/home.css` hides `.quick-buttons` with `display: none` while
  `data-pad-in-view` is set, which `HomePage` toggles from `useInView` on the function pad. The bar
  changes height the moment the pad scrolls in or out of view, so its top edge jumps under the
  finger. It also has `backdrop-filter: blur(8px)` over a 94 % opaque background, which blurs
  everything under it on every scroll frame for an effect nobody can see.
- Fix: keep the bar one height: hide the quick buttons with `visibility: hidden` and `opacity: 0`
  (with a short opacity transition) instead of `display: none`, or lay the main action over them.
  Drop the `backdrop-filter` and make the background opaque, as the shell's header now is. The
  same goes for `.settings-tabs` in `pages/Settings/settings.css` and `.unsaved-bar` in
  `components/UnsavedBar/unsavedBar.css`, which blur behind sticky bars too.

## 5. The home page is blank until the train and its settings arrive

- Measured: coming from the Command Station, the train app shows its header and footer around an
  empty page for 2 frames on Android and up to 12 on the iPhone before anything else appears.
- Cause: `pages/Home/HomePage.tsx` returns `null` until both `train` and `settings.data.config`
  have arrived, and only shows "Connecting to the train" after 250 ms. The settings request only
  starts once the WebSocket snapshot has arrived (`App` loads `settingsResource` when
  `snapshots > 0`), so the two round trips happen one after the other.
- Fix: render the stage at once at its final size (the map frame, the ticket and the action bar
  with placeholder text) and fill it in as data arrives.

## 6. On an iPad in landscape the home page resizes with Safari's URL bar

- Measured: on the iPad in landscape, the element in the middle of the home page moved 28 px each
  time the viewport height changed by 56 px, as it does when the URL bar shows and hides.
- Cause: `pages/Home/home.css` sizes `.home-stage` with `height: calc(100dvh - 64px)` (and the map
  on short landscape phones with `max-height: calc(100dvh - 106px)`). `dvh` follows the URL bar,
  so the whole map scales, and everything on it moves, while the user scrolls.
- Fix: use `100svh`, the height with the URL bar showing, which does not change as it comes and
  goes.

## 7. The ticket re-renders four times a second at a station

- Cause: `components/StatusCard/StatusCard.tsx` calls `useNow(train.departs_in_ms !== null)`,
  which sets state every 250 ms while the train dwells, for a countdown in whole seconds.
- Fix: tick once a second, on the second the countdown changes, in a small component of its own so
  the rest of the card does not re-render.

## 8. Leaving the home page is slow on WebKit

- Measured: home to season takes 0.3 s on the throttled Android phone (0.6 s before the shell
  fixes) and 2.4 to 3.4 s on the iPhone and iPad (WebKit), where every other page change takes
  0.1 to 0.2 s.
- Cause: the shell now preloads the season and setup pages and switches to them without a blank
  frame, so what is left is the cost of the home page itself: tearing it down, and every frame
  drawn while it is still on screen, costs about half a second in WebKit (findings 1 to 3).
- Fix: findings 1 to 3.

## 9. The bottom of the home page on an iPad in landscape is a card, not the page

- Measured: rubber-band overscroll at the bottom of the home page on the iPad in landscape shows
  the page background (`--ui-background`) under a card-coloured edge (`--ui-card`).
- Cause: in the wide layout in `pages/Home/home.css` the dock fills the bottom of the stage with
  `--ui-card` and the footer is hidden, so the page ends on a card.
- Fix: end the page on `--ui-background` (padding under the dock), or give `.home-stage` the
  page background.
