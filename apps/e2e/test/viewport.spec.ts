/* SPDX-License-Identifier: GPL-3.0-or-later */

import { budgets } from '../src/budgets.ts'
import { shiftSummary } from '../src/metrics/layoutShift.ts'
import { round } from '../src/metrics/stats.ts'
import {
  type AnchorPosition,
  anchorShift,
  anchorTop,
  overscrollColors,
  pickAnchor,
} from '../src/metrics/viewportChecks.ts'
import { openPage, scrollRoom } from '../src/pages/openPage.ts'
import { startRecording, stopRecording } from '../src/probe/index.ts'
import { checksFor } from '../src/report/checks.ts'
import { test, testEachView } from './fixtures/smooth.ts'

const URL_BAR_PX = 56
const SETTLE_MS = 400

testEachView('viewport', async ({ page, hasTouch, viewport, app, view }) => {
  test.skip(!hasTouch || !viewport, 'only phones have a URL bar')
  const { width, height } = viewport ?? { width: 0, height: 0 }
  await openPage(page, app, view)
  const room = await scrollRoom(page)
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(room / 2))
  await page.waitForTimeout(SETTLE_MS)
  await pickAnchor(page)
  await startRecording(page)
  const before = await anchorTop(page)
  const tops: (AnchorPosition | null)[] = []
  for (const urlBar of [URL_BAR_PX, 0, -URL_BAR_PX, 0]) {
    await page.setViewportSize({ width, height: height + urlBar })
    await page.waitForTimeout(SETTLE_MS)
    tops.push(await anchorTop(page))
  }
  const recording = await stopRecording(page)
  const shifts = shiftSummary(recording.shifts)
  const colors = await overscrollColors(page)
  const anchorShiftPx =
    before === null
      ? null
      : round(
          Math.max(...tops.map((top) => anchorShift(before, top ?? before)))
        )
  return {
    metrics: { room, before, tops, shifts, colors },
    checks: checksFor(
      {
        anchorShiftPx,
        cls: recording.supports.layoutShift ? shifts.cls : null,
        canvasMismatches: [colors.top, colors.bottom].filter(
          (color) => color !== colors.canvas
        ).length,
      },
      budgets.viewport()
    ),
  }
})
