/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import readStoredDraft from '../utils/readStoredDraft'

const DRAFT_KEY = 'loconet-train-settings-draft'

/**
 * Keep the settings being edited in session storage, so leaving the page by any route loses
 * nothing; null clears it once the changes are saved or discarded.
 * @param config The draft, or null.
 */
export function storeDraft(config: TrainConfig | null) {
  if (config === null) sessionStorage.removeItem(DRAFT_KEY)
  else sessionStorage.setItem(DRAFT_KEY, JSON.stringify(config))
}

/**
 * The settings draft kept from earlier in this visit, or null.
 */
export function storedDraft(): TrainConfig | null {
  return readStoredDraft(sessionStorage.getItem(DRAFT_KEY))
}

/**
 * Whether the settings have unsaved changes.
 */
export function hasUnsaved(): boolean {
  return storedDraft() !== null
}
