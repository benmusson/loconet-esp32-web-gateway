/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useState } from 'react'

/** Changes kept here until Save, for the few settings that don't save as they change. */
export interface PendingChanges<T> {
  value: T
  pending: boolean
  change: (value: T) => void
  discard: () => void
}

/**
 * A value edited here and only sent when the user presses Save, for changes that would disrupt things half-made,
 * such as the Light Controller's address or the village's arrangement. It follows the saved value until edited.
 * @param saved The value as saved.
 * @param same Whether two values are the same, so an edit back to the saved value counts as no change.
 */
export default function usePendingChanges<T>(
  saved: T,
  same: (a: T, b: T) => boolean = Object.is
): PendingChanges<T> {
  const [edited, setEdited] = useState<{ value: T } | null>(null)
  const pending = edited !== null && !same(edited.value, saved)
  return {
    value: pending && edited ? edited.value : saved,
    pending,
    change: (value) => setEdited({ value }),
    discard: () => setEdited(null),
  }
}
