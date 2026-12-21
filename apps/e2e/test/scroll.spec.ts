import { apps, viewParts } from '../src/apps/index.ts'
import { budgets } from '../src/budgets.ts'
import { referenceTiming } from '../src/calibration/referenceTiming.ts'
import { scrollPage } from '../src/gestures/scroll.ts'
import { elementJumps } from '../src/metrics/fixedElements.ts'
import { frameTiming, scrollingIntervals } from '../src/metrics/frameTiming.ts'
import {
  shiftSummary,
  shiftsWhileScrolling,
} from '../src/metrics/layoutShift.ts'
import { longFrameSummary } from '../src/metrics/longFrames.ts'
import { openPage, scrollRoom } from '../src/pages/openPage.ts'
import { startRecording, stopRecording } from '../src/probe/index.ts'
import { checksFor } from '../src/report/checks.ts'
import { test } from './fixtures/smooth.ts'

const MAX_DISTANCE = 3000
const SCROLL_SPEED = 1500
const FLING_SPEED = 5000

for (const app of apps) {
  for (const route of app.views) {
    test(`scroll ${app.name} ${route}`, async ({
      page,
      cdp,
      layout,
      touch,
      engine,
      record,
    }, testInfo) => {
      const reference =
        engine === 'webkit'
          ? await referenceTiming(page.context(), testInfo.project.name)
          : null
      await openPage(page, app, route)
      const pinned = app.pinned(layout, viewParts(route).route)
      const watch = Object.fromEntries(
        Object.entries(pinned).map(([name, { selector }]) => [name, selector])
      )
      const distance = Math.min(await scrollRoom(page), MAX_DISTANCE)
      await startRecording(page, { watch })
      if (distance > 0) {
        for (const speed of touch
          ? [SCROLL_SPEED, FLING_SPEED]
          : [SCROLL_SPEED]) {
          await scrollPage(page, cdp, { distance, speed, touch })
          await scrollPage(page, cdp, { distance: -distance, speed, touch })
        }
      }
      const recording = await stopRecording(page)
      const timing = frameTiming(scrollingIntervals(recording.samples))
      const longFrames = longFrameSummary(recording.longFrames)
      const shifts = shiftSummary(
        shiftsWhileScrolling(recording.shifts, recording.samples)
      )
      const jumps = Object.fromEntries(
        Object.entries(pinned).map(([name, { anchor }]) => [
          name,
          elementJumps(recording.samples, name, anchor),
        ])
      )
      const scrolled = timing.frames > 0
      await record({
        scenario: 'scroll',
        app: app.name,
        page: route,
        metrics: { distance, timing, reference, longFrames, shifts, jumps },
        checks: checksFor(
          {
            p95Ms: scrolled ? timing.p95Ms : null,
            droppedPercent: scrolled ? timing.droppedPercent : null,
            worstMs: scrolled ? timing.worstMs : null,
            blockingMs: recording.supports.longAnimationFrame
              ? longFrames.blockingMs
              : null,
            pinnedJumps: Object.values(jumps).reduce(
              (sum, each) => sum + each.jumps,
              0
            ),
            cls: recording.supports.layoutShift ? shifts.cls : null,
          },
          budgets.scroll(engine, reference)
        ),
      })
    })
  }
}
