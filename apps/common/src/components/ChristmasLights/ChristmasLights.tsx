import './christmasLights.css'

/**
 * A string of twinkling lights along the bottom edge of its positioned parent, such as a sticky
 * header. Purely decorative; it holds still when the user asks for reduced motion.
 */
export default function ChristmasLights() {
  return <div className="christmas-lights" aria-hidden />
}
