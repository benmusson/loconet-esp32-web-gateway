/* SPDX-License-Identifier: GPL-3.0-or-later */

import useGateway from '../../../../hooks/useGateway'
import formatTimeOfDay from '../../utils/formatTimeOfDay'

/**
 * When the zone history starts, such as `04:32`, or null before the first snapshot.
 */
export default function useHistorySince(): string | null {
  const since = useGateway((state) => state.historySince)
  return since === null ? null : formatTimeOfDay(since)
}
