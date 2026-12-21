/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  hasUnsaved,
  saveStoredDraft,
  setDraftSaver,
  storeDraft,
  storedDraft,
} from '../../src/store/leaveGuard'

function memoryStorage() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
  }
}

describe('leaveGuard', () => {
  beforeEach(() => vi.stubGlobal('sessionStorage', memoryStorage()))
  afterEach(() => {
    setDraftSaver(null)
    vi.unstubAllGlobals()
  })

  it('keeps unsaved changes until they are cleared', () => {
    const config = trainConfig()
    config.train.speed_limit = 70
    expect(hasUnsaved()).toBe(false)
    storeDraft(config)
    expect(hasUnsaved()).toBe(true)
    expect(storedDraft()).toEqual(config)
    storeDraft(null)
    expect(hasUnsaved()).toBe(false)
  })

  it('saves through the settings page when it is open', async () => {
    expect(await saveStoredDraft()).toBe(false)
    const save = vi.fn(async () => true)
    setDraftSaver(save)
    expect(await saveStoredDraft()).toBe(true)
    expect(save).toHaveBeenCalledOnce()
  })
})
