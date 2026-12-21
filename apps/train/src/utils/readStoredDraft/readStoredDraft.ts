/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

/**
 * A settings draft kept in session storage, or null when there is none or it is not a draft.
 * @param text The stored text, or null.
 */
export default function readStoredDraft(
  text: string | null
): TrainConfig | null {
  if (text === null) return null
  try {
    const value = JSON.parse(text) as Partial<TrainConfig> | null
    const looksRight =
      typeof value === 'object' &&
      value !== null &&
      Array.isArray(value.zones) &&
      Array.isArray(value.train?.functions) &&
      typeof value.timetable === 'object' &&
      Array.isArray(value.schedule?.days)
    return looksRight ? (value as TrainConfig) : null
  } catch {
    return null
  }
}
