const FLIP: Keyframe[] = [{ transform: 'scaleY(0.6)' }, { transform: 'none' }]

/**
 * Flip a split-flap tile into place as it appears, with the Web Animations API so the page hears
 * no animation events. Use as a ref callback; it does nothing when the user asked for less motion.
 * @param tile The tile, or null as it goes.
 */
export default function flipIn(tile: HTMLElement | null): void {
  if (!tile || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  tile.animate(FLIP, { duration: 350, easing: 'ease-out' })
}
