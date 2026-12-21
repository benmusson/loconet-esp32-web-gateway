/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useState } from 'react'

/**
 * When this browser last saw `value` change, in ms since the epoch. Use it to count down from
 * durations the gateway reports relative to when it sent them.
 * @param value The value to watch, compared by identity.
 */
export default function useReceivedAt(value: unknown): number {
  const [seen, setSeen] = useState(() => ({ value, at: Date.now() }))
  if (seen.value === value) return seen.at
  const next = { value, at: Date.now() }
  setSeen(next)
  return next.at
}
