/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon } from '@loconet-web-gateway/ui'
import { useMutationState } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { AUTO_SAVE_KEY } from '../../hooks/useAutoSave'
import './saveStatus.css'

const SHOW_SAVED_MS = 2_000

/**
 * How the latest change saved as you go fared, in the one place every settings page shows it, at the end of its nav
 * bar: Saving…, then Saved for a moment, or Not saved when the gateway refused it.
 */
export default function SaveStatus() {
  const latest = useMutationState({
    filters: { mutationKey: AUTO_SAVE_KEY },
    select: (mutation) => ({
      status: mutation.state.status,
      at: mutation.state.submittedAt,
    }),
  }).at(-1)
  const [shownAt, setShownAt] = useState(0)
  useEffect(() => {
    if (latest?.status !== 'success') return
    setShownAt(latest.at)
    const timer = setTimeout(() => setShownAt(0), SHOW_SAVED_MS)
    return () => clearTimeout(timer)
  }, [latest?.status, latest?.at])
  const state =
    latest?.status === 'pending'
      ? 'saving'
      : latest?.status === 'error'
        ? 'failed'
        : shownAt !== 0 && shownAt === latest?.at
          ? 'saved'
          : null
  return (
    <span className="save-status" data-state={state ?? undefined} role="status">
      {state === 'saving' && 'Saving…'}
      {state === 'saved' && (
        <>
          <Icon name="check" size={16} /> Saved
        </>
      )}
      {state === 'failed' && 'Not saved'}
    </span>
  )
}
