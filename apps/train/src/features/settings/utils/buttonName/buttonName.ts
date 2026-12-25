/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'

/**
 * What one of the train's buttons is called: its label, or `Button 2` while it has none.
 * @param button The button, if there is one.
 * @param number Its number in the train's buttons, from 1.
 */
export default function buttonName(
  button: Pick<TrainFunction, 'label'> | undefined,
  number: number
): string {
  return button?.label.trim() || `Button ${number}`
}
