/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

/**
 * The sections that saw the train while it ran but that no place uses, lowest address first.
 * @param sections The addresses of the sections that saw the train running.
 * @param zones The places in order.
 */
export default function unassignedSections(
  sections: readonly number[],
  zones: readonly TrainZone[]
): number[] {
  const used = new Set(zones.map(({ sensor }) => sensor))
  return sections.filter((address) => !used.has(address)).sort((a, b) => a - b)
}
