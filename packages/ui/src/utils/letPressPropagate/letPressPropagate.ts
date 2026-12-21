/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { PressEvent } from 'react-aria'

/**
 * An `onPressStart` handler that lets the pointer event go on to the elements around the pressed
 * one, so a finger that lands on a button in a sheet can still drag the sheet.
 * @param event The press that started.
 */
export default function letPressPropagate(event: PressEvent): void {
  event.continuePropagation()
}
