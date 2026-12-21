/* SPDX-License-Identifier: GPL-3.0-or-later */

import { viewParts } from '../src/apps/index.ts'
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
import { sum } from '../src/metrics/stats.ts'
import { openPage, scrollRoom } from '../src/pages/openPage.ts'
import { startRecording, stopRecording } from '../src/probe/index.ts'
import { checksFor } from '../src/report/checks.ts'
import { testEachView } from './fixtures/smooth.ts'

const MAX_DISTANCE = 3000
const SCROLL_SPEED = 1500
const FLING_SPEED = 5000

testEachView(
  'scroll',
  async ({ page, cdp, layout, hasTouch, engine, app, view, testInfo }) => {
    const reference =
      engine === 'webkit'
        ? await referenceTiming(page.context(), testInfo.project.name)
        : null
    await openPage(page, app, view)
    const pinned = app.pinned(layout, viewParts(view).route)
    const watch = Object.fromEntries(
      Object.entries(pinned).map(([name, { selector }]) => [name, selector])
    )
    const distance = Math.min(await scrollRoom(page), MAX_DISTANCE)
    await startRecording(page, { watch })
    const speeds = hasTouch ? [SCROLL_SPEED, FLING_SPEED] : [SCROLL_SPEED]
    for (const speed of distance > 0 ? speeds : []) {
      await scrollPage(page, cdp, { distance, speed, touch: hasTouch })
      await scrollPage(page, cdp, {
        distance: -distance,
        speed,
        touch: hasTouch,
      })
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
    return {
      metrics: { distance, timing, reference, longFrames, shifts, jumps },
      checks: checksFor(
        {
          p95Ms: scrolled ? timing.p95Ms : null,
          droppedPercent: scrolled ? timing.droppedPercent : null,
          worstMs: scrolled ? timing.worstMs : null,
          blockingMs: recording.supports.longAnimationFrame
            ? longFrames.blockingMs
            : null,
          pinnedJumps: sum(Object.values(jumps).map((each) => each.jumps)),
          cls: recording.supports.layoutShift ? shifts.cls : null,
        },
        budgets.scroll(engine, reference)
      ),
    }
  }
)
