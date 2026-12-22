/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

const SAVE_AFTER_MS = 600

/** Settings being edited that save themselves as they change. */
export interface AutosaveDraft<T> {
  value: T | null
  errors: Record<string, string>
  unsaved: boolean
  saveError: Error | null
  onChange: (value: T) => void
  onSave: (value: T) => void
  saving: boolean
}

/** What an autosaving draft edits and how. */
export interface AutosaveOptions<T> {
  key: string
  saved: T | null
  errorsOf: (value: T) => Record<string, string>
  toSave: (value: T) => T
  save: (value: T) => Promise<unknown>
}

/**
 * Settings to edit that save themselves. A change shows at once and is saved a moment after the last one, as long as
 * nothing in it needs fixing; leaving the page saves what is waiting. A value can also be saved at once, as with a Save
 * button. Saves run one at a time.
 * @param options What is saved now, what is wrong with a value, how it is tidied and saved, and a name for the queue.
 */
export default function useAutosaveDraft<T>({
  key,
  saved,
  errorsOf,
  toSave,
  save,
}: AutosaveOptions<T>): AutosaveDraft<T> {
  const [draft, setDraft] = useState<T | null>(null)
  const { mutate, error, isPending } = useMutation({
    mutationKey: [key],
    scope: { id: key },
    mutationFn: save,
  })
  const waiting = useRef<T | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const flush = useRef(() => {})
  flush.current = () => {
    clearTimeout(timer.current)
    const value = waiting.current
    waiting.current = null
    if (value === null) return
    mutate(toSave(value), {
      onSuccess: () =>
        setDraft((current) => (current === value ? null : current)),
    })
  }
  useEffect(() => () => flush.current(), [])

  const value = draft ?? saved
  return {
    value,
    errors: value === null ? {} : errorsOf(value),
    unsaved: draft !== null,
    saveError: error,
    saving: isPending,
    onSave: (next) => {
      setDraft(next)
      waiting.current = next
      flush.current()
    },
    onChange: (next) => {
      setDraft(next)
      clearTimeout(timer.current)
      const fine = Object.keys(errorsOf(next)).length === 0
      waiting.current = fine ? next : null
      if (fine) timer.current = setTimeout(() => flush.current(), SAVE_AFTER_MS)
    },
  }
}
