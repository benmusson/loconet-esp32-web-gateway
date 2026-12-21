/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'

import { TIMETABLE_DEFAULTS } from '../../../../utils/upgradeConfig'

export type Chance = 'reverse_percent' | 'extra_laps_percent' | 'pace_percent'

/**
 * The timetable with one kind of variety switched on or off: off sets its chance to 0; on keeps
 * a chance already set, or uses the usual one.
 * @param timetable The timetable.
 * @param chance Which chance to switch.
 * @param on Whether it should happen sometimes.
 */
export default function toggleChance(
  timetable: TrainTimetable,
  chance: Chance,
  on: boolean
): TrainTimetable {
  const value = on ? timetable[chance] || TIMETABLE_DEFAULTS[chance] : 0
  return { ...timetable, [chance]: value }
}
