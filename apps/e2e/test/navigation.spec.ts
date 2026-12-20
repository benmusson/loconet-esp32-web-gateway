import { type AppSpec, apps } from '../src/apps/index.ts'
import { budgets, type Engine } from '../src/budgets.ts'
import { openPage } from '../src/pages/openPage.ts'
import { checksFor } from '../src/report/checks.ts'
import {
  measurePageChange,
  type PageChange,
} from '../src/scenarios/pageChange.ts'
import { test } from './fixtures/smooth.ts'

const ANY_HEADING =
  '.app-main :is(.page h1, .page h2, h1, .status-card-headline)'

interface Mode {
  name: string
  capture: boolean
  timed: boolean
}

const MODES: Record<Engine, Mode[]> = {
  throttled: [{ name: 'screencast', capture: true, timed: true }],
  chromium: [{ name: 'screencast', capture: true, timed: true }],
  webkit: [
    { name: 'timing', capture: false, timed: true },
    { name: 'screenshots', capture: true, timed: false },
  ],
}

const checks = (
  change: PageChange,
  engine: Engine,
  pixels = true,
  timed = true
) =>
  checksFor(
    {
      msToContent: timed ? change.transition.msToContent : null,
      blankFrames: change.transition.blankFrames,
      staleScrollFrames: change.transition.staleScrollFrames,
      jumps: change.transition.jumps,
      finalScrollY: change.transition.finalScrollY,
      backgroundChanges: change.transition.backgroundChanges,
      flashFrames:
        pixels && change.pixels.frames
          ? change.pixels.flashFrames.length
          : null,
      blankScreens:
        pixels && change.pixels.frames
          ? change.pixels.blankFrames.length
          : null,
    },
    budgets.navigation(engine)
  )

const otherApp = (app: AppSpec) => apps.find((each) => each !== app) ?? app

for (const app of apps) {
  test(`navigate ${app.name}`, async ({
    page,
    cdp,
    layout,
    engine,
    record,
  }, testInfo) => {
    const [first, ...rest] = app.routes
    for (const mode of MODES[engine]) {
      await page.goto('about:blank')
      await openPage(page, app, first)
      let from = first
      for (const route of [...rest, ...(app.name === 'train' ? [first] : [])]) {
        const change = await measurePageChange({
          page,
          cdp,
          testInfo,
          name: `${mode.name}-${from}-to-${route}`,
          link: await app.link(page, route, layout),
          probe: { content: app.content, heading: app.heading },
          capture: mode.capture,
        })
        await record({
          scenario: 'navigation',
          app: app.name,
          page: `${from} > ${route} (${mode.name})`,
          metrics: change,
          checks: checks(change, engine, mode.capture, mode.timed),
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
    record,
  }, testInfo) => {
    const [first] = app.routes
    const { key, unlike } = otherApp(app).theme
    await page.addInitScript(
      ([name, value]) => localStorage.setItem(name, value),
      [key, unlike]
    )
    await openPage(page, app, first)
    const change = await measurePageChange({
      page,
      cdp,
      testInfo,
      name: `to-${otherApp(app).name}`,
      link: await app.otherApp(page, layout),
      probe: { content: '.app-main', heading: ANY_HEADING },
      newDocument: true,
    })
    const {
      msToContent: _load,
      blankFrames: _blank,
      blankScreens: _screens,
      ...rest
    } = budgets.navigation(engine)
    await record({
      scenario: 'app change',
      app: app.name,
      page: `${app.name} > ${otherApp(app).name} (${unlike})`,
      metrics: change,
      checks: checks(change, engine, engine !== 'webkit').filter(
        (check) => check.name in rest
      ),
    })
  })
}
