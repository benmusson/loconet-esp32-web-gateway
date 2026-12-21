/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainPace } from '@loconet-web-gateway/api'

const labels: Record<TrainPace, string> = {
  leisurely: 'Leisurely',
  regular: 'Regular',
  express: 'Express',
}

/**
 * A trip's pace as a label, such as `Express`.
 * @param pace The pace.
 */
export default function paceLabel(pace: TrainPace): string {
  return labels[pace]
}
