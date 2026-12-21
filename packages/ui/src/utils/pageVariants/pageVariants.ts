/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Transition, Variants } from 'motion/react'

/** How a page arrives: `slide` pushes in from the side, `sheet` rises from the bottom. */
export type PageMotion = 'slide' | 'sheet'

/** What the page change is: going back (pop or dismiss), and whether to cut motion down. */
export interface PageChange {
  back: boolean
  reduced: boolean
}

const SPRING: Transition = { type: 'spring', bounce: 0, visualDuration: 0.35 }
const SHEET_SPRING: Transition = {
  type: 'spring',
  bounce: 0,
  visualDuration: 0.4,
}
const FADE: Transition = { duration: 0.2, ease: 'easeOut' }

const INSTANT: Transition = { duration: 0 }

function covering({ back, reduced }: PageChange, motion: PageMotion) {
  return reduced || motion === 'sheet' || !back
}

function leaving(
  target: Record<string, string | number>,
  zIndex: number,
  transition: Transition
) {
  return { ...target, zIndex, transition: { ...transition, zIndex: INSTANT } }
}

/**
 * Motion variants for a page as it enters (`enter`), rests (`shown`) and leaves (`exit`), with the
 * `PageChange` as the custom value. Pages push in from the right and pop back to the right, and
 * the page underneath moves a third of the way, like iOS. Sheets rise from the bottom and fall
 * back. With reduced motion the new page fades in over the old one, which stays put, so no frame
 * shows the background.
 * @param motion How the page arrives.
 */
export default function pageVariants(motion: PageMotion): Variants {
  const transition = motion === 'sheet' ? SHEET_SPRING : SPRING
  return {
    enter: (change: PageChange) => {
      const zIndex = covering(change, motion) ? 2 : 1
      if (change.reduced) return { opacity: 0, zIndex }
      if (motion === 'sheet') return { y: '100vh', zIndex }
      return { x: change.back ? '-30%' : '100%', zIndex }
    },
    shown: (change: PageChange) => ({
      x: 0,
      y: 0,
      opacity: 1,
      transition: change.reduced ? FADE : transition,
    }),
    exit: (change: PageChange) => {
      const zIndex = covering(change, motion) && motion !== 'sheet' ? 1 : 2
      if (change.reduced) {
        return leaving({ opacity: motion === 'sheet' ? 0 : 1 }, zIndex, FADE)
      }
      if (motion === 'sheet') return leaving({ y: '100vh' }, zIndex, transition)
      return leaving({ x: change.back ? '100%' : '-30%' }, zIndex, transition)
    },
  }
}
