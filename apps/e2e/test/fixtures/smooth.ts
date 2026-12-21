/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  test as base,
  type CDPSession,
  expect,
  type Page,
  type TestInfo,
  type ViewportSize,
} from '@playwright/test'

import { type AppSpec, apps, type Layout } from '../../src/apps/index.ts'
import type { Engine } from '../../src/budgets.ts'
import { cdpFor } from '../../src/cdp/session.ts'
import { installProbe } from '../../src/probe/index.ts'
import { knownFinding } from '../../src/report/knownIssues.ts'
import {
  type Check,
  RESULT_ATTACHMENT,
  type ScenarioResult,
} from '../../src/report/types.ts'

const PHONE_WIDTH = 720

interface SmoothFixtures {
  cdp: CDPSession | null
  layout: Layout
  engine: Engine
}

const cpuSlowdown = (testInfo: TestInfo) =>
  Number(testInfo.project.metadata.cpuThrottle ?? 1)

/** Playwright's test with the frame probe in every page and the project's CPU slowdown applied. */
export const test = base.extend<SmoothFixtures>({
  page: async ({ page }, use) => {
    await page.addInitScript(installProbe)
    await use(page)
  },
  cdp: [
    async ({ page }, use, testInfo) => {
      await use(await cdpFor(page, cpuSlowdown(testInfo)))
    },
    { auto: true },
  ],
  layout: async ({ viewport }, use) => {
    await use((viewport?.width ?? 1280) < PHONE_WIDTH ? 'phone' : 'desktop')
  },
  engine: async ({ cdp }, use, testInfo) => {
    const throttled = cpuSlowdown(testInfo) > 1
    await use(cdp ? (throttled ? 'throttled' : 'chromium') : 'webkit')
  },
})

/**
 * Report what a scenario measured and hold each check to its budget, unless a finding explains it.
 * @param measured The scenario's result.
 */
export async function record(measured: ScenarioResult): Promise<void> {
  const result = {
    ...measured,
    checks: measured.checks.map((check) => ({
      ...check,
      known: knownFinding(measured, check.name),
    })),
  }
  await test.info().attach(RESULT_ATTACHMENT, {
    body: JSON.stringify(result),
    contentType: 'application/json',
  })
  for (const check of result.checks) {
    if (check.value === null || check.known) continue
    expect
      .soft(check.value, `${result.page}: ${check.name}`)
      .toBeLessThanOrEqual(check.limit)
  }
}

/** Everything a scenario needs to measure one view of an app. */
export interface ViewUnderTest extends SmoothFixtures {
  page: Page
  viewport: ViewportSize | null
  hasTouch: boolean
  testInfo: TestInfo
  app: AppSpec
  view: string
}

/** What a scenario measured on one view, and the checks held to its budgets. */
export interface ViewMeasurement {
  metrics: Record<string, unknown>
  checks: Check[]
}

/**
 * A test of a scenario for every view of both apps, named `<scenario> <app> <view>`, that records
 * what the scenario measured.
 * @param scenario The scenario's name.
 * @param measure Opens the view, measures it and builds its checks.
 */
export function testEachView(
  scenario: string,
  measure: (view: ViewUnderTest) => Promise<ViewMeasurement>
): void {
  for (const app of apps) {
    for (const view of app.views) {
      test(`${scenario} ${app.name} ${view}`, async ({
        page,
        cdp,
        layout,
        engine,
        viewport,
        hasTouch,
      }, testInfo) => {
        const measured = await measure({
          page,
          cdp,
          layout,
          engine,
          viewport,
          hasTouch,
          testInfo,
          app,
          view,
        })
        await record({ scenario, app: app.name, page: view, ...measured })
      })
    }
  }
}

export { expect }
