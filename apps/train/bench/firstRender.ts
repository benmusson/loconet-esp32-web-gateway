/* SPDX-License-Identifier: GPL-3.0-or-later */
import { lookup } from 'node:dns/promises'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import { parseArgs } from 'node:util'
import {
  type BrowserContext,
  type BrowserType,
  chromium,
  devices,
  webkit,
} from 'playwright'

type Marks = Record<string, number | undefined>
type Samples = Record<string, number[]>

const DATA_ON_SCREEN = [
  '.home:not(.home-skeleton) .map-train',
  '.home:not(.home-skeleton) .station-status-place:not(:empty)',
]
const DATA_TIMEOUT_MS = 30000
const CACHE_SETTLE_MS = 1000

const BROWSERS: [string, BrowserType, object][] = [
  ['webkit iphone', webkit, devices['iPhone 15']],
  ['chromium', chromium, devices['Pixel 7']],
]

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    runs: { type: 'string', default: '7' },
    json: { type: 'string' },
  },
})
const runs = Number(values.runs)
const urls = positionals.length > 0 ? positionals : ['http://10.200.0.92']

function recordMarks(selectors: string[]) {
  const marks: Record<string, number> = {}
  Object.assign(window, { benchMarks: marks })
  const NativeSocket = window.WebSocket
  window.WebSocket = class extends NativeSocket {
    constructor(...args: ConstructorParameters<typeof WebSocket>) {
      super(...args)
      marks.wsCreated ??= performance.now()
      this.addEventListener('open', () => {
        marks.wsOpen ??= performance.now()
      })
      this.addEventListener('message', () => {
        marks.wsMessage ??= performance.now()
      })
    }
  }
  const ready = () =>
    selectors.every((selector) => document.querySelector(selector) !== null)
  const watch = () => {
    if (ready()) marks.data = performance.now()
    else requestAnimationFrame(watch)
  }
  requestAnimationFrame(watch)
}

function readMarks(): Marks {
  const [navigation] = performance.getEntriesByType(
    'navigation'
  ) as PerformanceNavigationTiming[]
  const resources = performance.getEntriesByType(
    'resource'
  ) as PerformanceResourceTiming[]
  const paints = performance.getEntriesByType('paint')
  const asset = (pattern: RegExp) =>
    resources.find((entry) => pattern.test(entry.name))
  const js = asset(/\/assets\/index-[^/]*\.js$/)
  const css = asset(/\/assets\/[^/]*\.css$/)
  const paint = (name: string) =>
    paints.find((entry) => entry.name === name)?.startTime
  const marks = (window as unknown as { benchMarks: Record<string, number> })
    .benchMarks
  const since = (start?: number, end?: number) =>
    start === undefined || end === undefined ? undefined : end - start
  return {
    'dns lookup': navigation.domainLookupEnd - navigation.domainLookupStart,
    'tcp connect': navigation.connectEnd - navigation.connectStart,
    'html ttfb': navigation.responseStart - navigation.requestStart,
    'html done': navigation.responseEnd,
    'js download': js && js.responseEnd - js.startTime,
    'js done': js?.responseEnd,
    'css download': css && css.responseEnd - css.startTime,
    'css done': css?.responseEnd,
    'first paint': paint('first-paint'),
    'first contentful paint': paint('first-contentful-paint'),
    'ws open': since(marks.wsCreated, marks.wsOpen),
    'ws first message': since(marks.wsCreated, marks.wsMessage),
    'ws first message at': marks.wsMessage,
    'data on screen': marks.data,
  }
}

async function loadOnce(context: BrowserContext, url: string): Promise<Marks> {
  const page = await context.newPage()
  await page.goto(url)
  await page.waitForFunction(
    () =>
      (window as unknown as { benchMarks: Record<string, number> }).benchMarks
        .data !== undefined,
    undefined,
    { timeout: DATA_TIMEOUT_MS }
  )
  const marks = await page.evaluate(readMarks)
  await page.close()
  return marks
}

function add(samples: Samples, marks: Marks) {
  for (const [name, value] of Object.entries(marks)) {
    if (value === undefined) continue
    samples[name] ??= []
    samples[name].push(value)
  }
}

async function benchBrowser(type: BrowserType, device: object, url: string) {
  const cold: Samples = {}
  const warm: Samples = {}
  for (let run = 0; run < runs; run++) {
    const profile = mkdtempSync(join(tmpdir(), 'first-render-'))
    const context = await type.launchPersistentContext(profile, device)
    await context.addInitScript(recordMarks, DATA_ON_SCREEN)
    add(cold, await loadOnce(context, url))
    await setTimeout(CACHE_SETTLE_MS)
    add(warm, await loadOnce(context, url))
    await context.close()
    rmSync(profile, { recursive: true, force: true })
  }
  return { cold, warm }
}

async function benchLookup(host: string): Promise<Samples> {
  const samples: number[] = []
  for (let run = 0; run < runs; run++) {
    const started = performance.now()
    await lookup(host, { family: 4 })
    samples.push(performance.now() - started)
  }
  return { [`os lookup ${host}`]: samples }
}

function median(sorted: number[]) {
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

function summarize(title: string, samples: Samples) {
  console.log(`\n${title}`)
  console.log(
    'metric'.padEnd(24),
    'median'.padStart(8),
    'min'.padStart(8),
    'max'.padStart(8),
    'n'.padStart(4)
  )
  for (const [name, values] of Object.entries(samples)) {
    const sorted = [...values].sort((a, b) => a - b)
    const cells = [median(sorted), sorted[0], sorted[sorted.length - 1]]
    console.log(
      name.padEnd(24),
      ...cells.map((cell) => cell.toFixed(0).padStart(8)),
      String(sorted.length).padStart(4)
    )
  }
}

const results: Record<string, Samples> = {}
for (const url of urls) {
  const host = new URL(url).hostname
  if (isIP(host) === 0) results[`${url} lookup`] = await benchLookup(host)
  for (const [name, type, device] of BROWSERS) {
    const { cold, warm } = await benchBrowser(type, device, url)
    results[`${url} ${name} cold`] = cold
    results[`${url} ${name} warm`] = warm
  }
}
for (const [title, samples] of Object.entries(results)) {
  summarize(title, samples)
}
if (values.json) writeFileSync(values.json, JSON.stringify(results, null, 2))
