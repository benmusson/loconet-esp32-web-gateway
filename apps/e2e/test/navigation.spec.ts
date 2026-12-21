/* SPDX-License-Identifier: GPL-3.0-or-later */

import { type AppSpec, apps } from '../src/apps/index.ts'
import { budgets, type Engine } from '../src/budgets.ts'
import { openPage } from '../src/pages/openPage.ts'
import { checksFor } from '../src/report/checks.ts'
import {
  measurePageChange,
  type PageChange,
} from '../src/scenarios/pageChange.ts'
import { record, test } from './fixtures/smooth.ts'

const ANY_HEADING =
  '.app-main :is(.page h1, .page h2, h1, .status-card-headline)'

interface Pass {
  name: string
  capture: boolean
  timed: boolean
}

const PASSES: Record<Engine, Pass[]> = {
  throttled: [{ name: 'screencast', capture: true, timed: true }],
  chromium: [{ name: 'screencast', capture: true, timed: true }],
  webkit: [
    { name: 'timing', capture: false, timed: true },
    { name: 'screenshots', capture: true, timed: false },
  ],
}

const pageChangeValues = (
  change: PageChange,
  { capture, timed }: Omit<Pass, 'name'>
) => {
  const pixels = capture && change.pixels.frames > 0
  return {
    ...change.transition,
    msToContent: timed ? change.transition.msToContent : null,
    flashFrames: pixels ? change.pixels.flashFrames.length : null,
    blankScreens: pixels ? change.pixels.blankFrames.length : null,
  }
}

const otherApp = (app: AppSpec) => apps.find((each) => each !== app) ?? app

for (const app of apps) {
  test(`navigate ${app.name}`, async ({
    page,
    cdp,
    layout,
    engine,
  }, testInfo) => {
    const [first, ...rest] = app.routes
    const back = app.name === 'train' ? [first] : []
    for (const pass of PASSES[engine]) {
      await page.goto('about:blank')
      await openPage(page, app, first)
      let from = first
      for (const route of [...rest, ...back]) {
        const change = await measurePageChange({
          page,
          cdp,
          testInfo,
          name: `${pass.name}-${from}-to-${route}`,
          link: await app.link(page, route, layout),
          probe: { content: app.content, heading: app.heading },
          capture: pass.capture,
        })
        await record({
          scenario: 'navigation',
          app: app.name,
          page: `${from} > ${route} (${pass.name})`,
          metrics: change,
          checks: checksFor(
            pageChangeValues(change, pass),
            budgets.navigation(engine)
          ),
        })
        from = route
      }
    }
  })

  test(`navigate from ${app.name} to ${otherApp(app).name}`, async ({
    page,
    cdp,
    layout,
    engine,
  }, testInfo) => {
    const other = otherApp(app)
    const { key, unlike } = other.theme
    await page.addInitScript(
      ([name, value]) => localStorage.setItem(name, value),
      [key, unlike]
    )
    await openPage(page, app, app.routes[0])
    const change = await measurePageChange({
      page,
      cdp,
      testInfo,
      name: `to-${other.name}`,
      link: await app.otherApp(page, layout),
      probe: { content: '.app-main', heading: ANY_HEADING },
      newDocument: true,
    })
    const pass = { capture: engine !== 'webkit', timed: false }
    await record({
      scenario: 'app change',
      app: app.name,
      page: `${app.name} > ${other.name} (${unlike})`,
      metrics: change,
      checks: checksFor(pageChangeValues(change, pass), budgets.appChange()),
    })
  })
}
