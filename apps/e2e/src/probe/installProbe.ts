/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  FrameSample,
  LongFrameEntry,
  Probe,
  ProbeOptions,
  ShiftEntry,
} from './types.ts'

interface ShiftTiming extends PerformanceEntry {
  value: number
  hadRecentInput: boolean
  sources: { node: Node | null }[]
}

interface LongFrameTiming extends PerformanceEntry {
  blockingDuration?: number
  scripts?: { invoker: string; sourceFunctionName: string; duration: number }[]
}

/**
 * The init script that records frames, layout shifts and long frames in the page. Playwright sends
 * it to the browser as source, so it uses nothing from outside itself.
 */
export function installProbe(): void {
  const describe = (node: Node | null) => {
    if (!(node instanceof Element)) return node?.nodeName ?? 'unknown'
    const id = node.id ? `#${node.id}` : ''
    const classes = [...node.classList].slice(0, 2).map((name) => `.${name}`)
    return `${node.localName}${id}${classes.join('')}`
  }
  const shifts: ShiftEntry[] = []
  const longFrames: LongFrameEntry[] = []
  const supports = { layoutShift: false, longAnimationFrame: false }
  const observe = (type: string, handle: (entry: PerformanceEntry) => void) => {
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) handle(entry)
      }).observe({ type, buffered: true })
      return PerformanceObserver.supportedEntryTypes.includes(type)
    } catch {
      return false
    }
  }
  supports.layoutShift = observe('layout-shift', (entry) => {
    const shift = entry as ShiftTiming
    shifts.push({
      t: shift.startTime,
      value: shift.value,
      hadRecentInput: shift.hadRecentInput,
      sources: shift.sources.map((source) => describe(source.node)),
    })
  })
  supports.longAnimationFrame = observe('long-animation-frame', (entry) => {
    const frame = entry as LongFrameTiming
    longFrames.push({
      t: frame.startTime,
      duration: frame.duration,
      blocking: frame.blockingDuration ?? 0,
      causes: (frame.scripts ?? [])
        .filter((script) => script.duration > 5)
        .map(
          (script) =>
            `${script.invoker} ${script.sourceFunctionName} ${Math.round(script.duration)}ms`
        ),
    })
  })
  if (!supports.longAnimationFrame) {
    observe('longtask', (entry) =>
      longFrames.push({
        t: entry.startTime,
        duration: entry.duration,
        blocking: Math.max(0, entry.duration - 50),
        causes: [],
      })
    )
  }

  let messages = 0
  const NativeSocket = window.WebSocket
  window.WebSocket = class extends NativeSocket {
    constructor(url: string | URL, protocols?: string | string[]) {
      super(url, protocols)
      this.addEventListener('message', () => {
        messages++
      })
    }
  }

  let options: ProbeOptions = {}
  let recording = false
  let start = 0
  let frames: number[] = []
  let samples: FrameSample[] = []
  let mutations = 0
  const mutated = new Map<string, number>()
  const watcher = new MutationObserver((records) => {
    mutations += records.length
    for (const record of records) {
      const target =
        record.target instanceof Element
          ? record.target
          : record.target.parentElement
      const name = describe(target)
      mutated.set(name, (mutated.get(name) ?? 0) + 1)
    }
  })
  const busiest = () =>
    [...mutated]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => `${name} x${count}`)

  const sticks = new Map<
    string,
    { top: number | null; bottom: number | null }
  >()
  const stickOf = (selector: string, element: Element) => {
    const known = sticks.get(selector)
    if (known) return known
    const style = getComputedStyle(element)
    const pinned = style.position === 'sticky' || style.position === 'fixed'
    const offset = (value: string) => {
      const parsed = Number.parseFloat(value)
      return pinned && !Number.isNaN(parsed) ? parsed : null
    }
    const stick = { top: offset(style.top), bottom: offset(style.bottom) }
    sticks.set(selector, stick)
    return stick
  }
  const edgesOf = (selector: string) => {
    const element = document.querySelector(selector)
    if (!element) return null
    const { top, bottom } = element.getBoundingClientRect()
    const stick = stickOf(selector, element)
    return { top, bottom, stickTop: stick.top, stickBottom: stick.bottom }
  }
  const headingOf = (selector: string) => {
    for (const element of document.querySelectorAll(selector)) {
      const { top, height } = element.getBoundingClientRect()
      if (height > 0) return { text: element.textContent ?? '', top }
    }
    return null
  }
  const sample = (t: number): FrameSample => {
    const content = options.content
      ? document.querySelector(options.content)
      : null
    const edges: Record<string, ReturnType<typeof edgesOf>> = {}
    for (const [name, selector] of Object.entries(options.watch ?? {})) {
      edges[name] = edgesOf(selector)
    }
    return {
      t,
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
      background: getComputedStyle(document.body ?? document.documentElement)
        .backgroundColor,
      contentHeight: content ? content.getBoundingClientRect().height : null,
      heading: options.heading ? headingOf(options.heading) : null,
      edges,
    }
  }
  const tick = (t: number) => {
    if (!recording) return
    frames.push(t)
    samples.push(sample(t))
    requestAnimationFrame(tick)
  }

  const CARRY_KEY = '__smooth_carry'
  const probe: Probe = {
    start: (next) => {
      options = next
      if (next.carryOver)
        sessionStorage.setItem(CARRY_KEY, JSON.stringify(next))
      frames = []
      samples = []
      sticks.clear()
      mutations = 0
      messages = 0
      mutated.clear()
      watcher.observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      })
      start = performance.now()
      recording = true
      if (next.sampleFrames !== false) requestAnimationFrame(tick)
    },
    stop: () => {
      recording = false
      watcher.disconnect()
      const end = performance.now()
      const within = (entry: { t: number }) =>
        entry.t >= start && entry.t <= end
      return {
        start,
        end,
        frames,
        samples,
        shifts: shifts.filter(within),
        longFrames: longFrames.filter(within),
        mutations: { count: mutations, targets: busiest() },
        messages,
        supports,
      }
    },
  }
  Object.assign(window, { __smooth: probe })
  const carried = sessionStorage.getItem(CARRY_KEY)
  if (carried) {
    sessionStorage.removeItem(CARRY_KEY)
    probe.start({ ...JSON.parse(carried), carryOver: false })
  }
}
