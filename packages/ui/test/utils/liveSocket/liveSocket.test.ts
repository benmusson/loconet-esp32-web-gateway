/* SPDX-License-Identifier: GPL-3.0-or-later */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import liveSocket, { type ConnectionState } from '../../../src/utils/liveSocket'

class FakeSocket {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3
  static made: FakeSocket[] = []

  readyState = FakeSocket.CONNECTING
  sent: string[] = []
  onopen: (() => void) | null = null
  onmessage: ((event: { data: unknown }) => void) | null = null
  onclose: (() => void) | null = null

  constructor(readonly url: string) {
    FakeSocket.made.push(this)
  }

  send(data: string) {
    this.sent.push(data)
  }

  close() {
    this.readyState = FakeSocket.CLOSED
  }

  open() {
    this.readyState = FakeSocket.OPEN
    this.onopen?.()
  }

  receive(data: string) {
    this.onmessage?.({ data })
  }

  die() {
    this.readyState = FakeSocket.CLOSED
    this.onclose?.()
  }
}

function latest(): FakeSocket {
  const socket = FakeSocket.made.at(-1)
  if (!socket) throw new Error('no socket made')
  return socket
}

const page = new EventTarget()
const shown = { visibilityState: 'visible' as DocumentVisibilityState }

function show(visibility: DocumentVisibilityState) {
  shown.visibilityState = visibility
  page.dispatchEvent(new Event('visibilitychange'))
}

let states: ConnectionState[]
let messages: string[]
let stop: () => void

function start(silenceMs?: number) {
  stop = liveSocket({
    url: 'ws://gateway/api/events',
    onMessage: (data) => messages.push(data),
    onStateChange: (state) => states.push(state),
    silenceMs,
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  FakeSocket.made = []
  states = []
  messages = []
  shown.visibilityState = 'visible'
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.stubGlobal('window', page)
  vi.stubGlobal('document', {
    get visibilityState() {
      return shown.visibilityState
    },
    addEventListener: page.addEventListener.bind(page),
    removeEventListener: page.removeEventListener.bind(page),
  })
})

afterEach(() => {
  stop()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('liveSocket', () => {
  it('connects, passes on messages and keeps the socket alive', () => {
    start()
    latest().open()
    latest().receive('hello')
    vi.advanceTimersByTime(10_000)
    expect(states).toEqual(['connecting', 'open'])
    expect(messages).toEqual(['hello'])
    expect(latest().sent).toEqual(['ping'])
  })

  it('reconnects at once after a drop without reporting it closed', () => {
    start()
    latest().open()
    latest().die()
    expect(FakeSocket.made).toHaveLength(2)
    latest().open()
    vi.advanceTimersByTime(5_000)
    expect(states).toEqual(['connecting', 'open', 'connecting', 'open'])
  })

  it('reports closed only once the connection stays down past the grace period', () => {
    start()
    latest().open()
    latest().die()
    latest().die()
    vi.advanceTimersByTime(2_999)
    expect(states.at(-1)).toBe('connecting')
    vi.advanceTimersByTime(1)
    expect(states.at(-1)).toBe('closed')
  })

  it('stays closed while it keeps trying, then opens', () => {
    start()
    latest().open()
    latest().die()
    latest().die()
    vi.advanceTimersByTime(3_000)
    latest().die()
    vi.advanceTimersByTime(2_000)
    expect(FakeSocket.made).toHaveLength(4)
    expect(states.at(-1)).toBe('closed')
    latest().open()
    expect(states.slice(-2)).toEqual(['closed', 'open'])
  })

  it('reconnects straight away when the page comes back with the socket gone', () => {
    start()
    latest().open()
    show('hidden')
    latest().readyState = FakeSocket.CLOSED
    show('visible')
    expect(FakeSocket.made).toHaveLength(2)
    expect(FakeSocket.made[0].onclose).toBeNull()
    latest().open()
    expect(states).not.toContain('closed')
  })

  it('replaces a socket that went quiet while the page was in the background', () => {
    start(8_000)
    latest().open()
    show('hidden')
    vi.setSystemTime(Date.now() + 60_000)
    expect(FakeSocket.made).toHaveLength(1)
    show('visible')
    expect(FakeSocket.made).toHaveLength(2)
  })

  it('keeps a socket that is still talking when the page comes back', () => {
    start(8_000)
    latest().open()
    show('hidden')
    vi.advanceTimersByTime(4_000)
    latest().receive('status')
    show('visible')
    page.dispatchEvent(new Event('pageshow'))
    expect(FakeSocket.made).toHaveLength(1)
  })

  it('replaces a socket that hears nothing for too long while shown', () => {
    start(8_000)
    latest().open()
    vi.advanceTimersByTime(5_000)
    latest().receive('status')
    vi.advanceTimersByTime(7_999)
    expect(FakeSocket.made).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(FakeSocket.made).toHaveLength(2)
  })

  it('leaves a quiet socket alone while the page is hidden', () => {
    start(8_000)
    latest().open()
    show('hidden')
    vi.advanceTimersByTime(30_000)
    expect(FakeSocket.made).toHaveLength(1)
  })

  it('checks again when the network comes back', () => {
    start()
    latest().open()
    latest().die()
    latest().die()
    page.dispatchEvent(new Event('online'))
    expect(FakeSocket.made).toHaveLength(3)
  })

  it('closes the socket and stops trying once stopped', () => {
    start()
    latest().open()
    const socket = latest()
    stop()
    socket.die()
    vi.advanceTimersByTime(10_000)
    show('visible')
    expect(FakeSocket.made).toHaveLength(1)
    expect(socket.readyState).toBe(FakeSocket.CLOSED)
  })
})
