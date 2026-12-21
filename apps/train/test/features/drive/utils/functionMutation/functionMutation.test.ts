/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainDrive } from '@loconet-web-gateway/api'
import { MutationObserver, QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import functionMutation, {
  FUNCTION_KEY,
} from '../../../../../src/features/drive/utils/functionMutation'
import shownFunction from '../../../../../src/features/drive/utils/shownFunction'

const gateway = vi.hoisted(() => ({
  sent: [] as TrainDrive[],
  replies: [] as (() => Promise<void>)[],
}))

vi.mock('../../../../../src/store', () => ({
  driveTrain: (drive: TrainDrive) => {
    gateway.sent.push(drive)
    return (gateway.replies.shift() ?? (async () => {}))()
  },
}))

function pending(client: QueryClient, number: number): boolean[] {
  return client
    .getMutationCache()
    .findAll({ mutationKey: [...FUNCTION_KEY, number], status: 'pending' })
    .map((mutation) => mutation.state.variables as boolean)
}

describe('functionMutation', () => {
  beforeEach(() => {
    gateway.sent.length = 0
    gateway.replies.length = 0
  })

  it('shows the key on at once and back off when the gateway refuses', async () => {
    const client = new QueryClient()
    gateway.replies.push(async () => {
      throw new Error('No power')
    })
    const observer = new MutationObserver(client, functionMutation(2))
    const sent = observer.mutate(true).catch(() => {})
    expect(shownFunction(pending(client, 2), false)).toBe(true)
    await sent
    expect(gateway.sent).toEqual([{ functions: { '2': true } }])
    expect(shownFunction(pending(client, 2), false)).toBe(false)
    expect(observer.getCurrentResult().error?.message).toBe('No power')
  })

  it('sends one function’s changes in order, the release after the press', async () => {
    const client = new QueryClient()
    let answerPress = () => {}
    gateway.replies.push(
      () =>
        new Promise<void>((resolve) => {
          answerPress = resolve
        })
    )
    const pressed = new MutationObserver(client, functionMutation(1)).mutate(
      true
    )
    const released = new MutationObserver(client, functionMutation(1)).mutate(
      false
    )
    await Promise.resolve()
    expect(gateway.sent).toHaveLength(1)
    expect(shownFunction(pending(client, 1), false)).toBe(false)
    answerPress()
    await pressed
    await released
    expect(gateway.sent).toEqual([
      { functions: { '1': true } },
      { functions: { '1': false } },
    ])
    expect(pending(client, 1)).toEqual([])
  })
})
