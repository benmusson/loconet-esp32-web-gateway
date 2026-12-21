/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LucideIcon } from 'lucide-react'

import { type IconName, icons } from './icons'

export interface IconProps {
  name: IconName
  size?: number
  className?: string
}

export interface LucideGlyphProps {
  icon: LucideIcon
  size?: number
  className?: string
}

/**
 * A Lucide icon drawn with a 2 px stroke at 24 units, scaled to `size`, hidden from screen
 * readers.
 */
export function LucideGlyph({
  icon: Glyph,
  size = 16,
  className,
}: LucideGlyphProps) {
  return <Glyph size={size} strokeWidth={2} aria-hidden className={className} />
}

/**
 * An icon by the name the apps use for it, as inline SVG from Lucide, so nothing is fetched at
 * runtime.
 */
export default function Icon({ name, size, className }: IconProps) {
  return <LucideGlyph icon={icons[name]} size={size} className={className} />
}
