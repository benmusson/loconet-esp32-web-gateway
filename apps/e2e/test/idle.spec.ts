import { apps } from '../src/apps/index.ts'
import { budgets } from '../src/budgets.ts'
import { idleCost, readCounters } from '../src/cdp/performanceMetrics.ts'
import { runningAnimations } from '../src/metrics/animations.ts'
import { longFrameSummary } from '../src/metrics/longFrames.ts'
import { round } from '../src/metrics/stats.ts'
import { openPage } from '../src/pages/openPage.ts'
import { startRecording, stopRecording } from '../src/probe/index.ts'
import { checksFor } from '../src/report/checks.ts'
import { test } from './fixtures/smooth.ts'

const IDLE_MS = 5000

for (const app of apps) {
  for (const route of app.routes) {
    test(`idle ${app.name} ${route}`, async ({ page, cdp, engine, record }) => {
      await openPage(page, app, route)
      const before = cdp ? await readCounters(cdp) : null
      await startRecording(page, { sampleFrames: false })
      await page.waitForTimeout(IDLE_MS)
      const recording = await stopRecording(page)
      const after = cdp ? await readCounters(cdp) : null
      const cost = before && after ? idleCost(before, after) : null
      const animations = await runningAnimations(page)
      const mainThread = animations.filter(
        (each) => each.endless && !each.composited
      )
      const seconds = (recording.end - recording.start) / 1000
      await record({
        scenario: 'idle',
        app: app.name,
        page: route,
        metrics: {
          cost,
          mutations: recording.mutations,
          messagesPerSecond: round(recording.messages / seconds),
          longFrames: longFrameSummary(recording.longFrames),
          animations,
        },
        checks: checksFor(
          {
            layoutsPerSecond: cost?.layoutsPerSecond ?? null,
            styleRecalcsPerSecond: cost?.styleRecalcsPerSecond ?? null,
            scriptMsPerSecond: cost?.scriptMsPerSecond ?? null,
            mutationsPerSecond: round(recording.mutations.count / seconds),
            mainThreadAnimations: mainThread.length,
          },
          budgets.idle(engine, round(recording.messages / seconds))
        ),
      })
    })
  }
}
