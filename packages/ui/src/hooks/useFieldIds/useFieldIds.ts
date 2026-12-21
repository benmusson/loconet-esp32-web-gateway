/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createContext, useContext } from 'react'

export interface FieldIds {
  control: string
  note: string | undefined
}

export const FieldIdsContext = createContext<FieldIds | null>(null)

/**
 * The ids a `Field` gives its control and its hint or error, or null outside a field.
 * A control uses them for its `id` and `aria-describedby`.
 */
export default function useFieldIds(): FieldIds | null {
  return useContext(FieldIdsContext)
}
