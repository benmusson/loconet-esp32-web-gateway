/* SPDX-License-Identifier: GPL-3.0-or-later */
import { parseJson } from '@loconet-web-gateway/common'

import type { SensorHit } from '../../store/sensorHits'

export interface StoredHistory {
  sensorHits: SensorHit[]
  historySince: number | null
}

function isHit(value: unknown): value is SensorHit {
  const hit = value as SensorHit
  return (
    typeof hit === 'object' &&
    hit !== null &&
    Number.isInteger(hit.address) &&
    Number.isFinite(hit.at)
  )
}

/**
 * Sensor hit history saved as JSON, or an empty history when the text is not one.
 * @param text The saved text, or null when nothing was saved.
 */
export default function storedHistory(text: string | null): StoredHistory {
  const parsed = (text === null ? null : parseJson(text)) as {
    sensorHits?: unknown
    historySince?: unknown
  } | null
  const hits = Array.isArray(parsed?.sensorHits) ? parsed.sensorHits : []
  const since = parsed?.historySince
  return {
    sensorHits: hits.filter(isHit),
    historySince: typeof since === 'number' ? since : null,
  }
}
