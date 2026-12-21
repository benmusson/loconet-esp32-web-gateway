/* SPDX-License-Identifier: GPL-3.0-or-later */
import { parseJson } from '@loconet-web-gateway/common'

import { RECENT_LOCO_LIMIT } from '../rememberLoco'

/**
 * The recent loco addresses saved as JSON, ignoring anything that is not a list of addresses.
 * @param text The saved text, or null when nothing was saved.
 */
export default function storedLocos(text: string | null): number[] {
  const parsed = text === null ? null : parseJson(text)
  if (!Array.isArray(parsed)) return []
  return parsed
    .filter((value): value is number => Number.isInteger(value) && value >= 0)
    .slice(0, RECENT_LOCO_LIMIT)
}
