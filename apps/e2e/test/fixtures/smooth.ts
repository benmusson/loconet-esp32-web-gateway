import { test as base, type CDPSession, expect } from '@playwright/test'

import type { Layout } from '../../src/apps/index.ts'
import type { Engine } from '../../src/budgets.ts'
import { throttleCpu } from '../../src/cdp/cpu.ts'
import { cdpFor } from '../../src/cdp/session.ts'
import { installProbe } from '../../src/probe/index.ts'
import { knownFinding } from '../../src/report/knownIssues.ts'
import {
  RESULT_ATTACHMENT,
  type ScenarioResult,
} from '../../src/report/types.ts'

const PHONE_WIDTH = 720

interface SmoothFixtures {
  cdp: CDPSession | null
  layout: Layout
  touch: boolean
  engine: Engine
  record: (result: ScenarioResult) => Promise<void>
}

/**
 * Playwright's test with the frame probe in every page, the project's CPU slowdown applied, and
 * `record` to report a scenario's measurements and hold them to their budgets.
 */
export const test = base.extend<SmoothFixtures>({
  page: async ({ page }, use) => {
    await page.addInitScript(installProbe)
    await use(page)
  },
  cdp: [
    async ({ page }, use, testInfo) => {
      const cdp = await cdpFor(page)
      const rate = Number(testInfo.project.metadata.cpuThrottle ?? 1)
      if (cdp && rate > 1) await throttleCpu(cdp, rate)
      await use(cdp)
    },
    { auto: true },
  ],
  layout: async ({ viewport }, use) => {
    await use((viewport?.width ?? 1280) < PHONE_WIDTH ? 'phone' : 'desktop')
  },
  touch: async ({ hasTouch }, use) => {
    await use(hasTouch)
  },
  engine: async ({ cdp }, use, testInfo) => {
    const throttled = Number(testInfo.project.metadata.cpuThrottle) > 1
    await use(cdp ? (throttled ? 'throttled' : 'chromium') : 'webkit')
  },
  record: async ({ engine: _ }, use, testInfo) => {
    await use(async (measured) => {
      const result = {
        ...measured,
        checks: measured.checks.map((check) => ({
          ...check,
          known: knownFinding(measured, check.name),
        })),
      }
      await testInfo.attach(RESULT_ATTACHMENT, {
        body: JSON.stringify(result),
        contentType: 'application/json',
      })
      for (const check of result.checks) {
        if (check.value === null || check.known) continue
        expect
          .soft(check.value, `${result.page}: ${check.name}`)
          .toBeLessThanOrEqual(check.limit)
      }
    })
  },
})

export { expect }
