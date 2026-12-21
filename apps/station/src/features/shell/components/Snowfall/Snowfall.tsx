/* SPDX-License-Identifier: GPL-3.0-or-later */
import './snowfall.css'

/**
 * Snow falling behind the page content. Purely decorative; it holds still when the user asks for
 * reduced motion.
 */
export default function Snowfall() {
  return <div className="snowfall" aria-hidden />
}
