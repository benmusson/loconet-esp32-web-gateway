/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useStateQuery } from '@loconet-web-gateway/ui'

import { liveQuery, type StationState } from '../../store'

/**
 * The part of the gateway state that `select` picks; the component re-renders when it changes.
 * @param select Returns a part of the state as stored, not a new object.
 */
export default function useGateway<Selected>(
  select: (state: StationState) => Selected
): Selected {
  return useStateQuery(liveQuery, select)
}
