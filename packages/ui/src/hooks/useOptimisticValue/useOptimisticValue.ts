/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useCallback, useEffect, useState } from 'react'

import settleOptimistic, { type Pending } from '../../utils/settleOptimistic'

/**
 * A value that changes here at once and then follows the server: what was set shows straight
 * away, until the server reports the same, a reset (after a failure), or the wait runs out.
 * @param server The value the server last reported.
 * @param waitMs How long to show a change the server has not confirmed.
 * @returns The value to show, a setter for a change made here, and a reset back to the server's.
 */
export default function useOptimisticValue<Value>(
  server: Value,
  waitMs = 2000
): [Value, (value: Value) => void, () => void] {
  const [pending, setPending] = useState<Pending<Value> | null>(null)
  const shown = settleOptimistic(pending, server, Date.now(), waitMs)

  useEffect(() => {
    if (pending === null) return
    if (!shown.pending) {
      setPending(null)
      return
    }
    const left = waitMs - (Date.now() - pending.since)
    const timer = setTimeout(() => setPending(null), Math.max(0, left))
    return () => clearTimeout(timer)
  }, [pending, shown.pending, waitMs])

  const set = useCallback(
    (value: Value) => setPending({ value, since: Date.now() }),
    []
  )
  const reset = useCallback(() => setPending(null), [])
  return [shown.value, set, reset]
}
