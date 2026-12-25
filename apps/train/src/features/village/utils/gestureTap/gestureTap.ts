/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The parts of a drag gesture's state that tell a tap. */
export interface TapState {
  tap: boolean
  down: boolean
}

/**
 * Whether a drag handler is being told of a finished tap. use-gesture reports a tap once, as the finger lifts, and
 * never marks it as the last event, since a tap never became a drag.
 * @param state The drag gesture's state.
 */
export default function gestureTap({ tap, down }: TapState): boolean {
  return tap && !down
}
