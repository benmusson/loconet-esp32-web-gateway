/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type QueryKey, useQuery } from '@tanstack/react-query'

import type stateQuery from '../../utils/stateQuery'

/**
 * The part of a `stateQuery` that `select` picks; the component re-renders when it changes.
 * @param options The state's query options.
 * @param select Returns a part of the state as stored, not a new object.
 */
export default function useStateQuery<
  State extends object,
  Key extends QueryKey,
  Selected,
>(
  options: ReturnType<typeof stateQuery<State, Key>>,
  select: (state: State) => Selected
): Selected {
  return useQuery({ ...options, select }).data as Selected
}
