/* SPDX-License-Identifier: GPL-3.0-or-later */
/** How a new view arrives: pushed in from the side, popped back, or presented and dismissed from the bottom. */
export type ViewMotion = 'push' | 'pop' | 'present' | 'dismiss'

const FADE: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]

const SLIDES: Record<ViewMotion, Keyframe[]> = {
  push: [
    { transform: 'translate3d(28%, 0, 0)', opacity: 0 },
    { transform: 'none', opacity: 1 },
  ],
  pop: [
    { transform: 'translate3d(-20%, 0, 0)', opacity: 0 },
    { transform: 'none', opacity: 1 },
  ],
  present: [
    { transform: 'translate3d(0, 48px, 0)', opacity: 0 },
    { transform: 'none', opacity: 1 },
  ],
  dismiss: FADE,
}

/**
 * The keyframes for a view arriving: a short slide in from where it comes from, or only a fade
 * when the user asks for less motion. Only transform and opacity change, so it runs on the
 * compositor.
 * @param motion How the view arrives.
 * @param reduced Whether the user asked for less motion.
 */
export default function entranceKeyframes(
  motion: ViewMotion,
  reduced: boolean
): Keyframe[] {
  return reduced ? FADE : SLIDES[motion]
}
