/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import coalesce from '../../../src/utils/coalesce'

function deferredSender() {
  const sent: number[] = []
  const pending: (() => void)[] = []
  const send = (value: number) =>
    new Promise<void>((resolve) => {
      sent.push(value)
      pending.push(resolve)
    })
  const finishNext = async () => {
    pending.shift()?.()
    await new Promise((resolve) => setTimeout(resolve))
  }
  return { sent, send, finishNext }
}

describe('coalesce', () => {
  it('sends the first value at once', () => {
    const sender = deferredSender()
    coalesce(sender.send).push(1)
    expect(sender.sent).toEqual([1])
  })
  it('sends only the latest value queued during a send', async () => {
    const sender = deferredSender()
    const coalescer = coalesce(sender.send)
    const done = coalescer.push(1)
    coalescer.push(2)
    coalescer.push(3)
    await sender.finishNext()
    expect(sender.sent).toEqual([1, 3])
    await sender.finishNext()
    await done
    expect(coalescer.busy).toBe(false)
  })
  it('drops the queued value on cancel', async () => {
    const sender = deferredSender()
    const coalescer = coalesce(sender.send)
    const done = coalescer.push(1)
    coalescer.push(2)
    coalescer.cancel()
    await sender.finishNext()
    await done
    expect(sender.sent).toEqual([1])
  })
  it('rejects when the last send failed and keeps sending after a failure', async () => {
    const sent: number[] = []
    const coalescer = coalesce(async (value: number) => {
      sent.push(value)
      if (value === 1) throw new Error('busy')
    })
    await expect(coalescer.push(1)).rejects.toThrow('busy')
    await expect(coalescer.push(2)).resolves.toBeUndefined()
    expect(sent).toEqual([1, 2])
  })
})
