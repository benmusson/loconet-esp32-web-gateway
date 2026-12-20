import { apps } from '../src/apps/index.ts'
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
import { test } from './fixtures/smooth.ts'

const URL_BAR_PX = 56
const SETTLE_MS = 400

for (const app of apps) {
  for (const route of app.routes) {
    test(`viewport ${app.name} ${route}`, async ({
      page,
      touch,
      viewport,
      record,
    }) => {
      test.skip(!touch || !viewport, 'only phones have a URL bar')
      if (!viewport) return
      await openPage(page, app, route)
      const room = await scrollRoom(page)
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(room / 2))
      await page.waitForTimeout(SETTLE_MS)
      await pickAnchor(page)
      await startRecording(page)
      const before = await anchorTop(page)
      const tops: (AnchorPosition | null)[] = []
      for (const height of [
        viewport.height + URL_BAR_PX,
        viewport.height,
        viewport.height - URL_BAR_PX,
        viewport.height,
      ]) {
        await page.setViewportSize({ width: viewport.width, height })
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
      await record({
        scenario: 'viewport',
        app: app.name,
        page: route,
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
      })
    })
  }
}
