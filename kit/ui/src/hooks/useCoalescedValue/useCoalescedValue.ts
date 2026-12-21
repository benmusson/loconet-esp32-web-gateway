/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useCallback, useMemo, useRef, useState } from 'react'

import coalesce, { type Coalescer } from '../../utils/coalesce'

export interface CoalescedValue<T> {
  draft: T | null
  sender: Coalescer<T>
  set: (value: T) => Promise<void>
  cancel: () => void
  startDrag: () => void
  endDrag: () => void
}

/**
 * A value set by a control such as a slider and sent through `coalesce`, so dragging sends at
 * most one request at a time. The control shows `draft`, the value asked for, until the drag
 * has ended and nothing is left to send; then `draft` is null and the control shows the value
 * the device reports.
 * @param send Sends one value; keep it stable, a new function starts a new sender.
 * @returns `set` shows and sends a value, rejecting like `Coalescer.push`; `cancel` drops the
 * queued value and the draft; `startDrag` and `endDrag` bracket a drag.
 */
export default function useCoalescedValue<T>(
  send: (value: T) => Promise<unknown>
): CoalescedValue<T> {
  const [draft, setDraft] = useState<T | null>(null)
  const dragging = useRef(false)
  const sender = useMemo(() => coalesce(send), [send])

  const settle = useCallback(() => {
    if (!dragging.current && !sender.busy) setDraft(null)
  }, [sender])

  const set = useCallback(
    (value: T) => {
      setDraft(value)
      return sender.push(value).finally(settle)
    },
    [sender, settle]
  )

  const cancel = useCallback(() => {
    sender.cancel()
    setDraft(null)
  }, [sender])

  return {
    draft,
    sender,
    set,
    cancel,
    startDrag: () => {
      dragging.current = true
    },
    endDrag: () => {
      dragging.current = false
      settle()
    },
  }
}
