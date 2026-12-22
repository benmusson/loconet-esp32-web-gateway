/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useTrain from '../../../../hooks/useTrain'
import unassignedSections from '../../utils/unassignedSections'

/**
 * The sections that have seen the train running since the app opened but that no place uses.
 * @param zones The places in order.
 */
export default function useUnassignedSections(
  zones: readonly TrainZone[]
): number[] {
  const sections = useTrain((state) => state.sectionsRunning)
  return useMemo(() => unassignedSections(sections, zones), [sections, zones])
}
