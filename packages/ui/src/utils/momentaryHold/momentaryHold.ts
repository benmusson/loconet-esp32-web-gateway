/* SPDX-License-Identifier: GPL-3.0-or-later */

/** The shortest a momentary press lasts, so a sound plays out even on a quick tap. */
export const MIN_HOLD_MS = 800

/** The longest a momentary press lasts, in case the release never arrives. */
export const MAX_HOLD_MS = 10_000

export interface MomentaryHold {
  press: () => void
  release: () => void
}

/**
 * The timing of a button that is on only while held. `onChange` hears true once when the press
 * starts and false once when it ends. A release within 800 ms of the press waits until 800 ms
 * have passed, and a press ends by itself after ten seconds.
 * @param onChange Called with true when the press starts and false when it ends.
 */
export default function momentaryHold(
  onChange: (on: boolean) => void
): MomentaryHold {
  let held = false
  let pressedAt = 0
  let limit: ReturnType<typeof setTimeout> | undefined
  let letGo: ReturnType<typeof setTimeout> | undefined

  const change = (on: boolean) => {
    if (held === on) return
    held = on
    clearTimeout(limit)
    if (on) {
      pressedAt = Date.now()
      limit = setTimeout(() => change(false), MAX_HOLD_MS)
    }
    onChange(on)
  }

  return {
    press: () => {
      clearTimeout(letGo)
      change(true)
    },
    release: () => {
      clearTimeout(letGo)
      const early = MIN_HOLD_MS - (Date.now() - pressedAt)
      if (held && early > 0) letGo = setTimeout(() => change(false), early)
      else change(false)
    },
  }
}
