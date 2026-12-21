/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'

const labels: Record<Direction, string> = {
  forward: 'Forward',
  reverse: 'Reverse',
}

/**
 * A direction as a label, such as `Forward`.
 * @param direction The direction.
 */
export default function directionLabel(direction: Direction): string {
  return labels[direction]
}
