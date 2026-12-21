/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'

const labels: Record<TrainStatus['mode'], string> = {
  timetable: 'Timetable',
  manual: 'Driven by hand',
}

/**
 * The train's mode as a label, such as `Timetable`.
 * @param mode The mode.
 */
export default function modeLabel(mode: TrainStatus['mode']): string {
  return labels[mode]
}
