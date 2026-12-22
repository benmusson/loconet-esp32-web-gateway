/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { wledInfo } from '../../src/wled/info.ts'
import { createStandInWled } from '../../src/wled/standIn.ts'
import type { WledState } from '../../src/wled/state.ts'

const logged: string[] = []
const wled = createStandInWled((line) => logged.push(line))
let base = ''

beforeAll(async () => {
  await new Promise<void>((resolve) => wled.server.listen(0, resolve))
  base = `localhost:${(wled.server.address() as AddressInfo).port}`
})

afterAll(() => {
  wled.closeClients()
  wled.server.close()
})

const json = async <T>(path: string) =>
  (await (await fetch(`http://${base}${path}`)).json()) as T

async function openSocket() {
  const messages: { state: { seg: { start: number; stop: number }[] } }[] = []
  const socket = new WebSocket(`ws://${base}/ws`)
  socket.addEventListener('message', (event) =>
    messages.push(JSON.parse(String(event.data)))
  )
  await new Promise((resolve) => socket.addEventListener('open', resolve))
  return { socket, messages }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 150))

describe('the stand-in WLED board', () => {
  it('describes itself like WLED 0.14.0', async () => {
    const info = await json<ReturnType<typeof wledInfo>>('/json/info')
    expect(info).toMatchObject({
      ver: '0.14.0',
      leds: { count: 224, maxseg: 32, rgbw: true },
    })
    const effects = await json<string[]>('/json/eff')
    expect(effects[102]).toBe('Candle Multi')
    expect(info.fxcount).toBe(effects.length)
  })

  it('takes updates over its WebSocket and tells its clients', async () => {
    const { socket, messages } = await openSocket()
    socket.send(
      JSON.stringify({ on: true, tt: 10, seg: [{ id: 0, start: 0, stop: 7 }] })
    )
    await settle()
    socket.close()
    expect(wled.state.seg[0]).toMatchObject({ start: 0, stop: 7 })
    expect(messages.at(-1)?.state.seg[0]).toMatchObject({ stop: 7 })
    expect(await json<WledState>('/json/state')).toMatchObject({
      seg: [{ stop: 7 }],
    })
  })

  it('ignores a message longer than 1428 bytes', async () => {
    const { socket } = await openSocket()
    const padding = 'x'.repeat(1430)
    socket.send(
      JSON.stringify({ seg: [{ id: 0, start: 0, stop: 21, n: padding }] })
    )
    await settle()
    socket.close()
    expect(wled.state.seg[0].stop).toBe(7)
    expect(logged.at(-1)).toContain('ignored')
  })

  it('takes updates over HTTP too and serves its page', async () => {
    const response = await fetch(`http://${base}/json/state`, {
      method: 'POST',
      body: JSON.stringify({ seg: [{ id: 0, on: false }] }),
    })
    expect(await response.json()).toEqual({ success: true })
    expect(wled.state.seg[0].on).toBe(false)
    const page = await fetch(`http://${base}/`)
    expect(await page.text()).toContain('Village lights')
  })
})
