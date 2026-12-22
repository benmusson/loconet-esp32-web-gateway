/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MutationKey, useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

const SAVE_AFTER_MS = 600

/** The mutation key every auto-save runs under, which the save status follows. */
export const AUTO_SAVE_KEY: MutationKey = ['autosave']

/** Settings being edited that save themselves as they change. */
export interface AutoSave<T> {
  value: T | null
  errors: Record<string, string>
  unsaved: boolean
  saving: boolean
  saveError: Error | null
  onChange: (value: T) => void
  onSave: (value: T) => void
  discard: () => void
}

/** What an auto-saved value is and how it saves. */
export interface AutoSaveOptions<T> {
  key: string
  saved: T | null
  errorsOf: (value: T) => Record<string, string>
  toSave?: (value: T) => T
  save: (value: T) => Promise<unknown>
}

const unchanged = <T>(value: T) => value

/**
 * Settings that save as they change, the one way the app saves settings. A change shows at once and is saved a
 * moment after the last one, as long as nothing in it needs fixing; until then it stays here with what is wrong, and
 * leaving the page saves what is waiting. A value can also be saved at once, and a change that can't be saved thrown
 * away. Saves run
 * one at a time under AUTO_SAVE_KEY, so the save status shows how they went.
 * @param options A name for the value, what is saved now, what is wrong with a value, how it is tidied, and how it is
 * saved.
 */
export default function useAutoSave<T>({
  key,
  saved,
  errorsOf,
  toSave = unchanged,
  save,
}: AutoSaveOptions<T>): AutoSave<T> {
  const [draft, setDraft] = useState<T | null>(null)
  const { mutate, error, isPending } = useMutation({
    mutationKey: [...AUTO_SAVE_KEY, key],
    scope: { id: `autosave-${key}` },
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
    saving: isPending,
    saveError: error,
    onChange: (next) => {
      setDraft(next)
      clearTimeout(timer.current)
      const fine = Object.keys(errorsOf(next)).length === 0
      waiting.current = fine ? next : null
      if (fine) timer.current = setTimeout(() => flush.current(), SAVE_AFTER_MS)
    },
    onSave: (next) => {
      setDraft(next)
      waiting.current = next
      flush.current()
    },
    discard: () => {
      clearTimeout(timer.current)
      waiting.current = null
      setDraft(null)
    },
  }
}
