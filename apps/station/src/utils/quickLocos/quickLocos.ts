import type { Slot, Throttle } from '@loconet-gateway/api'

import isLocoSlot from '../isLocoSlot'

export interface QuickLoco {
  address: number
  note: string
}

const QUICK_LIMIT = 8

/**
 * Locos to offer for driving in one tap, each once and none already driven here: recent ones
 * first, then the Christmas train, then locos with a slot on the command station.
 * @param recent Recent addresses, most recent first.
 * @param train The Christmas train's address, or null when unknown.
 * @param slots The command station's slots.
 * @param throttles The throttles this gateway has.
 */
export default function quickLocos(
  recent: readonly number[],
  train: number | null,
  slots: Record<number, Slot>,
  throttles: Record<number, Throttle>
): QuickLoco[] {
  const candidates: QuickLoco[] = [
    ...recent.map((address) => ({ address, note: 'Recent' })),
    ...(train === null ? [] : [{ address: train, note: 'Christmas train' }]),
    ...Object.values(slots)
      .filter(isLocoSlot)
      .map((slot) => ({ address: slot.address, note: `Slot ${slot.slot}` })),
  ]
  const seen = new Set<number>()
  return candidates
    .filter((loco) => {
      if (throttles[loco.address] || seen.has(loco.address)) return false
      seen.add(loco.address)
      return true
    })
    .slice(0, QUICK_LIMIT)
}
