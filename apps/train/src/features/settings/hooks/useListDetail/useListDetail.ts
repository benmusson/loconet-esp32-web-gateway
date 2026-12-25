/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { useParams } from 'react-router'

import detailNumber from '../../utils/detailNumber'

/** The item a detail page shows and where it is in its list. */
export interface ListDetail<T> {
  index: number
  item: T
}

/**
 * The item of a list that the page's `:number` names, from 1. Once the item is gone, such as after Remove, the page
 * keeps the one it last showed while it goes back.
 * @param items The list.
 * @returns The item and its index, or null when the number names no item and none was shown.
 */
export default function useListDetail<T>(
  items: readonly T[]
): ListDetail<T> | null {
  const number = detailNumber(useParams().number, items.length)
  const last = useRef<ListDetail<T> | null>(null)
  if (number !== null)
    last.current = { index: number - 1, item: items[number - 1] }
  return last.current
}
